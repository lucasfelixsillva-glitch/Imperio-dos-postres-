# Imperio de Postres — versão otimizada

Versão estática em espanhol, destinada ao projeto Vercel já associado a https://www.imperiodospostres.online/ .
O repositório de produção estático usa a raiz do projeto: index.html e assets/ estão no primeiro nível. O vercel.json define a própria raiz como diretório de saída; não exige Node, npm ou variáveis de ambiente.

## Publicação
1. Abra o repositório GitHub já ligado ao projeto Vercel. Não crie um domínio novo.
2. Os arquivos index.html, style.css, app.js, config.js, meta-tracking.js, vercel.json e os WebP de assets/ ficam na raiz existente.
3. Faça commit na branch de produção (ou teste primeiro em uma branch de preview).
4. Confirme que o deploy da Vercel chegou a Ready e abra o domínio de vendas em celular e desktop.

## Rastreio
- Pixel Meta já utilizado: 3080608722298683. Site registra PageView após consentimento, ViewContent após exposição da oferta, eventos customizados ScrollDepth (25/50/75/90), OfferLinkClick e CheckoutClick.
- UTMs e IDs de campanha/conjunto/anúncio seguem para o checkout oficial. fbclid somente após consentimento; e-mail, telefone, dados de pagamento e tokens não são inseridos nas URLs pelo site.
- InitiateCheckout e Purchase pertencem à integração da própria Cakto. Não duplicar esses eventos no site. A configuração da Cakto foi conferida para enviar compra aprovada por API e navegador.
- Para testar eventos reais use Eventos de teste no Gerenciador de Eventos. O código local usa stub para não poluir o pixel.
- Revisão visual em navegador móvel, verificação de domínio e validação do evento Purchase de pagamento aprovado permanecem pendentes. Não gerar compras fictícias.

## Mudanças
- Redução dos blocos repetitivos, preservando método, receitas, os três bônus, demonstração de custo, preço-base US$14,90, perguntas frequentes e um único CTA externo.
- Atalho interno "Ver el método y el precio"; não conduz diretamente ao checkout.
- Imagens WebP separadas: apenas hero priorizado, demais carregam sob demanda.
- Transparência sobre impostos, encargos, parcelas e produtos adicionais opcionais.

## Diagnóstico independente da chegada (sem cookies ou nova coleta)
O Pixel de Meta continua sujeito à decisão explícita de marketing, inclusive o fbclid. Não tente corrigir a diferença LPV/cliques ignorando consentimento.
No projeto Vercel, use Observability → CDN Requests → Request Path `/` e, se aplicável, `/index.html`, em Production. Conte as requisições da rota do documento por janela fixa (mesmo fuso/timeframe da campanha) e confira respostas 2xx/304/redirecionamentos, erros e variações de domínio. Não some / e /index.html se a mesma navegação gerou dois pedidos. O relatório de CDN conta pedidos técnicos, não pessoas nem renderizações (inclui reloads, bots e tráfego não pago); a janela de retenção depende do plano. Não precisa instalar um coletor nem adicionar nova transmissão de cookies ou IDs. Consulte https://vercel.com/docs/observability e https://vercel.com/docs/manage-cdn-usage .
Se a contagem de visitas renderizadas continuar necessária, a alternativa nativa é Vercel Web Analytics ( https://vercel.com/docs/analytics/quickstart e https://vercel.com/docs/analytics/privacy-policy ). Ative apenas após conferir o plano e a base de privacidade/consentimento aplicável; use beforeSend para eliminar query string e fragmentos, sem transmitir fbclid/UTMs/dados pessoais. A Vercel usa um identificador diário derivado do request para visitantes e não usa cookies; não confunda com a medição de marketing. Custom events e UTMs dependem do plano. Nenhum script de analytics novo foi ativado nesta versão.
- Em mobile, comparar o toque no anúncio (cliques de saída) com os acessos documentais da Vercel, LPV da Meta e aberturas reais da Cakto; URLs de teste devem ser marcadas no UTMs para não confundir dados de mídia. Evitar criar pedidos/testes falsos.
- ViewContent agora representa exposição ao bloco do preço, e não apenas ao card/ilustração inteira. As comparações com versões anteriores precisam levar em conta a definição mais precisa. A página de compra continua com um só botão externo; o evento Purchase permanece responsabilidade da Cakto.
- O aviso do preço informa moeda e total verificáveis no checkout, sem inventar a conversão local e sem alterar os US$14,90.

- Cakto UTM Pro: normalização exclusiva do slug `imperio_postres_mvp_latam_es` vindo da Meta para o nome e ID confirmados da campanha e do conjunto de anúncios. As origens orgânicas e demais campanhas permanecem intactas. `utm_content` só recebe ID se o ID estiver na URL; não atribui anúncios sem evidência.
