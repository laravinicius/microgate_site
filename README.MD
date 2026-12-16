# Microgate IT Solutions Website

Este é o repositório do website institucional da Microgate IT Solutions, uma empresa especializada em soluções e serviços de TI. O site foi desenvolvido para apresentar a empresa, seus serviços, clientes e fornecer canais de contato.

## Visão Geral

O website da Microgate IT Solutions é uma plataforma estática e responsiva, projetada para ser informativa e de fácil navegação. Ele destaca a experiência da empresa desde 2001 e seu compromisso em simplificar a tecnologia para seus clientes.

## Funcionalidades

-   **Página Inicial (`index.html`)**: Apresenta a Microgate IT Solutions, sua missão e localização, com opções de contato e visualização de serviços.
-   **Sobre Nós (`sobre.html`)**: Detalha a história da empresa, sua missão, visão e valores, além de um convite para contato.
    -   **Serviços**: A seção com links para Assistência Técnica, Consultoria e Rede fica na página Sobre.
-   **Páginas de Serviço Detalhadas**:
    -   **Assistência Técnica (`assistencia.html`)**: Informações sobre os serviços de reparo e manutenção de hardware e software.
    -   **Consultoria (`consultoria.html`)**: Detalhes sobre gerenciamento e consultoria em informática e TI.
    -   **Rede (`rede.html`)**: Informações sobre serviços de infraestrutura e gerenciamento de rede.
-   **Clientes (`clientes.html`)**: Exibe os logotipos de empresas parceiras e clientes da Microgate IT Solutions.
-   **Teste de Conexão (`testeconexao.html`)**: Uma ferramenta integrada para que os usuários possam testar a velocidade de sua conexão à internet.
-   **Área Restrita (`restricted.html`)**: Links para sistemas internos e ferramentas de uso exclusivo da equipe Microgate (GLPI, Agenda de Técnicos, MK Auth, Webmail, etc.).
-   **Navegação Responsiva**: O site é otimizado para visualização em diferentes dispositivos (desktops, tablets e smartphones).
-   **Identidade visual**: Seções claras e escuras, com animações que respeitam a preferência por movimento reduzido.
-   **Componentes Reutilizáveis**: Cabeçalho e rodapé são carregados dinamicamente para consistência e facilidade de manutenção.
-   **Integração com WhatsApp**: Botões de contato direto via WhatsApp em várias páginas.

## Tecnologias Utilizadas

-   **HTML5**: Estrutura semântica das páginas.
-   **CSS**:
    -   **Tailwind CSS**: Framework CSS utilitário para estilização rápida e responsiva.
    -   **Custom CSS (`style.css`)**: Estilos adicionais e personalizações.
-   **JavaScript**:
    -   **`redesign.js`**: Vídeos de dicas, animações ao rolar e melhorias de acessibilidade do menu.
    -   **`components.js`**: Carregamento dinâmico de componentes como cabeçalho e rodapé.
    -   **`escala-abas.js`**: (Provavelmente para um painel administrativo interno) Gerenciamento de abas e exibição de escala de técnicos.
-   **Lucide Icons**: Biblioteca de ícones vetoriais leves e personalizáveis.
-   **Google Fonts**: Utilização das fontes DM Sans e Outfit no site institucional.

## Estrutura do Projeto

```
microgate_site/
├── css/
│   ├── output.css          # CSS gerado pelo Tailwind
│   └── style.css           # CSS customizado
├── img/                    # Imagens do site (logos, ícones, etc.)
├── js/
│   ├── components.js       # Script para carregar componentes (header, footer)
│   ├── escala-abas.js      # Script para gerenciamento de abas de escala (uso interno)
│   ├── redesign.js         # Vídeos, animações e acessibilidade do menu
│   ├── theme.js            # Script legado, não carregado pelo visual atual
│   └── version.js          # Versão de cache gerada pelo postbuild (cache busting)
├── components/
│   ├── footer.html         # Componente HTML do rodapé
│   └── header.html         # Componente HTML do cabeçalho
├── assistencia.html        # Página de Assistência Técnica
├── clientes.html           # Página de Clientes
├── consultoria.html        # Página de Consultoria
├── index.html              # Página Inicial
├── rede.html               # Página de Serviços de Rede
├── restricted.html         # Página de Área Restrita (links internos)
├── sobre.html              # Página Sobre Nós
└── testeconexao.html       # Página de Teste de Conexão
```

## Como Executar

Este é um site estático. Para visualizá-lo, basta abrir qualquer um dos arquivos `.html` diretamente em seu navegador web. Para um ambiente de desenvolvimento ou produção, os arquivos podem ser servidos por qualquer servidor web (Apache, Nginx, etc.).

### Servidor local com Docker

Com o Docker Desktop aberto, inicie o servidor uma vez:

```bash
docker compose up -d --build
```

Acesse `http://localhost:8089`. Os arquivos do projeto são montados no container, então alterações locais ficam disponíveis sem reconstruir a imagem. O container reinicia automaticamente quando o Docker Desktop iniciar.

Para parar o servidor:

```bash
docker compose down
```

> Sempre rodar `npm run build` antes de commitar qualquer mudança em `src/input.css`, `tailwind.config.js`, `components/*.html`, ou qualquer arquivo `.html`/`.js` referenciado no `<head>`. O `postbuild` atualiza os `?v=` (cache busting) automaticamente — commitar os arquivos alterados junto (`css/output.css`, `js/version.js` e os `.html` com novo `?v=`).

1.  Clone o repositório:
    ```bash
    git clone <URL_DO_REPOSITORIO>
    ```
2.  Navegue até o diretório do projeto:
    ```bash
    cd microgate_site
    ```
3.  Abra `index.html` em seu navegador.

## Contribuição

### Sincronização de Dicas de TI

O [workflow de Dicas de TI](https://github.com/laravinicius/microgate_site/actions/workflows/sync-nic-videos.yml) consulta o [catálogo do Cidadão na Rede](https://cidadaonarede.nic.br/pt/videos) a cada quatro horas. Ele incorpora publicações a partir de 04/08/2026, preserva a seleção anterior e atualiza os dados estruturados da página. A página inicial mostra os três vídeos mais recentes.

Quando houver alterações, o workflow executa o build para atualizar a versão do cache e envia os arquivos gerados à branch principal. A publicação no domínio depende da implantação dessa branch na Hostinger. Se a consulta falhar, a versão publicada continua disponível. É possível executar o workflow manualmente pela aba Actions.

Para conferir a integração localmente, use `npm ci`, `node scripts/sync-nic-videos.js` e `npm run build`.

Para contribuir com o projeto, por favor, entre em contato com a equipe de desenvolvimento da Microgate IT Solutions.

## Licença

Este projeto é proprietário da Microgate IT Solutions.
