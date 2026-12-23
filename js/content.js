/* All editable content. Change the text between the quotes. */
window.CONTENT = {
  recipientName: "[Nama Pasangan]",
  senderName: "[Nama Kamu]",
  specialDate: "[Ganti: tanggal istimewa kalian]",
  invitationMessage: "Ada sebuah cerita kecil yang ingin aku bagikan denganmu. Pelan-pelan saja, ya. Setiap halamannya aku siapkan untukmu.",

  heroImage: "assets/images/hero.jpg",
  musicPath: "assets/music/our-song.mp3",

  memories: [1, 2, 3, 4, 5, 6].map(function (n) {
    return {
      title: "[Ganti: judul kenangan " + n + "]",
      date: "[Ganti: tanggal]",
      story: "[Ganti: ceritakan momen ini dengan kata-katamu sendiri.]"
    };
  }),

  reasons: [1, 2, 3, 4, 5, 6].map(function (n) {
    return "[Ganti: alasan " + n + ", hal tentang dia yang tidak ingin kamu lupakan.]";
  }),

  letter: {
    date: "[Ganti: tanggal surat]",
    paragraphs: [
      "[Ganti: pembuka surat. Ceritakan apa yang kamu rasakan saat menulis ini.]",
      "[Ganti: hal yang paling kamu syukuri darinya tahun ini.]",
      "[Ganti: harapan atau janji yang ingin kamu sampaikan.]"
    ]
  },

  newYearMessage: "Selamat tahun baru, sayang. Aku senang bisa membuka lembaran baru ini bersamamu.",

  wishes: [1, 2, 3].map(function (n) {
    return "[Ganti: harapan " + n + " untuk tahun 2027.]";
  }),

  closingMessage: "Apa pun yang menunggu di depan, aku ingin menjalaninya bersamamu."
};
