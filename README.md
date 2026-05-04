# WorkTab

Um gestor de abas inteligente, focado em privacidade, organizado por projetos e direto no seu painel lateral. 

![License](https://img.shields.io/github/license/apenask/WorkTab)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Privacy](https://img.shields.io/badge/privacy-100%25_local-success)

---

## 📌 O que é

O **WorkTab** é uma extensão para navegadores Chromium (Chrome, Edge, Brave, etc.) desenhada para quem trabalha com muitos projetos ou tarefas diferentes ao mesmo tempo. 

Ele permite salvar as abas abertas da janela atual como um "projeto". Você pode fechar a janela com tranquilidade e, depois, restaurar todas as abas daquele projeto com um clique. Além disso, você pode organizar esses projetos usando categorias personalizadas, favoritar os mais importantes e usar o sistema de busca para achar rápido qualquer aba perdida.

Tudo isso rodando em um painel lateral (*side panel*) compacto, escuro e muito elegante.

## ✨ Recursos

- **Salvar e Fechar**: Salve as abas da janela atual e feche-as automaticamente.
- **Gerenciamento de Projetos**: Reabra projetos, exclua, renomeie ou adicione novas abas a projetos já existentes.
- **Categorias Personalizadas**: Crie pastas/categorias para separar "Trabalho", "Estudos", "Lazer", etc.
- **Busca Global**: Pesquise por nome do projeto, título de uma aba específica ou até por domínio.
- **Favoritos e Ordenação**: Fixe projetos importantes e ordene por recentes, alfabética ou favoritos.
- **Backup e Restauração**: Exporte todos os seus dados em um arquivo `.json` ou importe um backup anterior.
- **100% Offline e Privado**: Nenhum dado seu sai do navegador. Não há conta, não há servidor e não há coleta de dados.

## 🔒 Privacidade

A sua privacidade é absoluta. O **WorkTab** usa exclusivamente a API `chrome.storage.local` para salvar seus projetos, abas e configurações no próprio navegador. 

Não temos servidores externos, não utilizamos bancos de dados na nuvem, nem implementamos ferramentas de *analytics*. Para mais detalhes, confira a nossa [Política de Privacidade](PRIVACY.md).

## 🚀 Como Instalar Manualmente

Como a extensão ainda não está na loja oficial de extensões, você pode instalá-la facilmente em modo desenvolvedor:

1. Baixe o projeto em `.zip` ou clone o repositório:
   ```bash
   git clone https://github.com/apenask/WorkTab.git
   ```
2. Abra o seu navegador Chromium (Chrome, Brave, Edge) e acesse a página de extensões digitando na barra de endereços: `chrome://extensions/` (ou `edge://extensions/`).
3. No canto superior direito, ative o **Modo do desenvolvedor**.
4. Clique no botão **"Carregar sem compactação"** (ou *Load unpacked*).
5. Selecione a pasta `WorkTab` que você baixou.
6. Pronto! O ícone da extensão vai aparecer. Clique nele para abrir o painel lateral.

## 🛠️ Para Desenvolvedores e Estrutura do Projeto

O WorkTab foi construído focado na simplicidade e performance. A extensão é feita com **HTML, CSS e JavaScript puros (Vanilla)**, utilizando a versão mais recente para extensões (Manifest V3). 

Você não precisa rodar `npm install`, configurar builds complexas ou subir um servidor local. Basta clonar, carregar no navegador e começar a editar!

- `manifest.json`: Configurações principais da extensão.
- `popup.html`: Interface visual do painel lateral.
- `popup.css`: Estilização (Dark mode, design responsivo).
- `popup.js`: Toda a lógica da aplicação.
- `background.js`: Service worker para gerenciar ações em background e eventos do painel.

Quer contribuir? Leia o arquivo [CONTRIBUTING.md](CONTRIBUTING.md).

## 🗺️ Roadmap

- [ ] Lançamento na Chrome Web Store
- [ ] Suporte nativo a múltiplos idiomas (i18n)
- [ ] Atalhos de teclado customizáveis
- [ ] Exportação/Importação com sincronização via Google Drive (opcional, mantendo o default local)

## 📸 Interface

*(Insira aqui os screenshots da extensão quando publicar o repositório)*
> Sugestão: adicione prints da listagem de projetos, da busca, do modal de categorias e das opções do projeto.

## 🤝 Créditos

Desenvolvido com muito café e código por **Rickelme Alexandre**.

- **GitHub:** [apenask](https://github.com/apenask)
- Se a extensão te ajudou de alguma forma, considere apoiar o projeto: você encontrará as opções (como Pix) dentro do botão de "Créditos" na própria extensão!

## 📄 Licença

Este projeto é distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---
**WorkTab** - A sua vida no navegador, finalmente organizada.
