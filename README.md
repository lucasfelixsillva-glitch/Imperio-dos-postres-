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
