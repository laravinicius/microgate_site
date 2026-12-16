const fs = require('node:fs');
const path = require('node:path');
const { load } = require('cheerio/slim');

const catalogUrl = 'https://cidadaonarede.nic.br/pt/videos';
const firstSyncedDate = '2026-08-04';
const license = 'https://creativecommons.org/licenses/by-nd/4.0/';
const root = path.resolve(__dirname, '..');
const dataPath = path.join(root, 'data/dicas-ti-videos.js');
const pagePath = path.join(root, 'dicas-ti.html');
const dataPattern = /^window\.DICAS_TI_VIDEOS = (\[[\s\S]*\]);$/m;
const schemaPattern = /(<script type="application\/ld\+json">\r?\n)([\s\S]*?)(\r?\n<\/script>)/;

function readCatalog(html) {
  const $ = load(html);
  const text = (element, selector) => $(element).find(selector).first().text().replace(/\s+/g, ' ').trim();
  const videos = new Map();

  for (const card of $('.video-card')) {
    const id = $(card).find('img').first().attr('src')
      ?.match(/^https:\/\/img\.youtube\.com\/vi\/([\w-]{11})\/[^/]+$/)?.[1];
    const date = text(card, '.data').match(/^Postado em (\d{2})\/(\d{2})\/(\d{4})$/);
    const titulo = text(card, '.descricao-card h3');
    const descricao = text(card, '.descricao-card p');
    const categoria = text(card, '.tag-categoria');

    if (!id || !date || !titulo || !descricao || !categoria) {
      throw new Error(`Card incompleto no catálogo NIC.br (${titulo || id || 'sem título'}).`);
    }

    const publicadoEm = `${date[3]}-${date[2]}-${date[1]}`;
    const parsedDate = new Date(publicadoEm);
    if (!Number.isFinite(+parsedDate) || parsedDate.toISOString().slice(0, 10) !== publicadoEm) {
      throw new Error(`Data inválida no catálogo NIC.br (${titulo}).`);
    }

    if (!videos.has(id)) videos.set(id, { id, titulo, descricao, categoria, publicadoEm });
  }
  return videos;
}

async function sync() {
  const data = fs.readFileSync(dataPath, 'utf8');
  const page = fs.readFileSync(pagePath, 'utf8');
  const dataBlock = data.match(dataPattern);
  const schemaBlock = page.match(schemaPattern);
  if (!dataBlock || !schemaBlock) throw new Error('Bloco de vídeos ausente nos arquivos do site.');

  const current = JSON.parse(dataBlock[1]);
  const schema = JSON.parse(schemaBlock[2]);
  if (!current.length || schema['@type'] !== 'ItemList') {
    throw new Error('Formato inesperado nos dados de Dicas de TI.');
  }

  const response = await fetch(catalogUrl, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Catálogo NIC.br respondeu com HTTP ${response.status}.`);

  const catalog = readCatalog(await response.text());
  const currentIds = new Set(current.map(video => video.id));
  if (!current.some(video => catalog.has(video.id))) {
    throw new Error('O catálogo NIC.br não contém vídeos já conhecidos.');
  }

  const newVideos = [...catalog.values()]
    .filter(video => video.publicadoEm >= firstSyncedDate && !currentIds.has(video.id));
  const videos = [
    ...newVideos,
    ...current.map(video => {
      const published = catalog.get(video.id);
      if (published) return { ...video, publicadoEm: published.publicadoEm };
      if (video.publicadoEm) return video;
      throw new Error(`Data de publicação indisponível (${video.titulo}).`);
    })
  ].sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm));

  schema.itemListElement = videos.map((video, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'VideoObject',
      name: video.titulo,
      description: video.descricao,
      thumbnailUrl: `https://img.youtube.com/vi/${video.id}/mqdefault.jpg`,
      contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
      embedUrl: `https://www.youtube.com/embed/${video.id}`,
      uploadDate: video.publicadoEm,
      publisher: { '@type': 'Organization', name: 'NIC.br - Cidadão na Rede' },
      license
    }
  }));

  const dataJson = JSON.stringify(videos, null, 2).replace(/\n/g, data.includes('\r\n') ? '\r\n' : '\n');
  const schemaJson = JSON.stringify(schema, null, 2)
    .replace(/</g, '\\u003c')
    .replace(/\n/g, page.includes('\r\n') ? '\r\n' : '\n');
  const updatedData = data.replace(dataPattern, () => `window.DICAS_TI_VIDEOS = ${dataJson};`);
  const updatedPage = page.replace(schemaPattern, (_, start, __, end) => start + schemaJson + end);

  if (updatedData !== data) fs.writeFileSync(dataPath, updatedData);
  if (updatedPage !== page) fs.writeFileSync(pagePath, updatedPage);
  console.log(`${catalog.size} vídeos no catálogo NIC.br, ${newVideos.length} novos e ${videos.length} no site.`);
}

sync().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
