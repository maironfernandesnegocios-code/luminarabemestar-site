/*
 * CONFIGURAÇÃO — o único arquivo que você edita.
 * Depois de editar, arraste a pasta inteira de novo no Netlify.
 */
window.UD_CONFIG = {
  // Links de compra da Hotmart (checkout) de cada complemento. Vazio = botão "Em breve".
  checkout: {
    "guia-de-aceleracao": "",
    "ancora-da-abundancia": "",
  },

  // Código que libera cada complemento. Mande o código na página de obrigado ou no e-mail da Hotmart.
  // A compradora digita o código na loja do app, OU abre direto o link:
  //   https://SEU-SITE.netlify.app/#/liberar/GUIA-ACELERA-7Q4K
  codigos: {
    "guia-de-aceleracao": "GUIA-ACELERA-7Q4K",
    "ancora-da-abundancia": "ANCORA-ABUNDA-3M8P",
  },

  // Suporte (aparece no Perfil). WhatsApp só números, com DDI. Vazio = não aparece.
  suporte: {
    whatsapp: "",
    email: "",
  },

  // Liberação dos áudios: quantos já chegam liberados e de quantos em quantos dias libera mais 1.
  // everyDays: 0 = tudo liberado de uma vez.
  liberacao: { initial: 3, everyDays: 1 },
};
