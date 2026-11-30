# Leonardo Dariva — portfólio V2

Conceito editorial com direção japonesa sombria, tipografia condensada, preto e vermelho. Esta V2 tem [repositório próprio](https://github.com/leonardodariva/site_portfolio-edicao-video-leo-v2); a versão anterior permanece separada.

## Visualização local

Na pasta do projeto, rode um servidor HTTP estático, por exemplo:

```bash
python3 -m http.server 3000 --directory dist
```

Depois abra `http://localhost:3000`.

## Conteúdo e integração

1. Publique `dist/` como site estático.
2. Os vídeos curtos apresentam as edições de Inês Regiane, Exclusive, PowerGo e Recigo. A seção de design gráfico inclui o mídia kit de Ícaro e Vitória. As demonstrações ficam ocultas. Ao adicionar um trabalho real, retire `hidden` do card correspondente e, para vídeos longos, da seção, nas duas páginas. Oculte os cards de demonstração que sobrarem e preserve as proporções 9:16, 16:9 e 1:1.
3. O formulário de contato usa Netlify Forms. O painel oferece e-mail e Instagram. O botão de copiar e-mail usa a área de transferência do navegador.
4. Mantenha `assets/castelo-cerejeiras.webp` como fundo fixo do site ou troque por um asset próprio com direitos de uso.

Os cards demonstrativos estão identificados como demo e não afirmam clientes, métricas ou credenciais.

## Publicação no Netlify

Importe o repositório como um novo projeto. O arquivo netlify.toml indica a pasta dist como diretório de publicação. O comando de build usa o endereço do projeto para gerar os links absolutos das capas de compartilhamento. Habilite a detecção de formulários no Netlify e verifique os envios após publicar.
