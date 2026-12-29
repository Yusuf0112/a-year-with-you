
/* A Year With You: personalized memories gallery */
(function () {
  "use strict";

  var gallery = document.getElementById("memory-gallery");

  if (!gallery) return;

  var cards = gallery.querySelectorAll(".memory-card");

  var memories = [
    {
      title: "A Beautiful Part of My Universe",
      date: "",
      story: ""
    },
    {
      title: "A Little Lost in the Bus",
      date: "",
      story: "Di antara banyak momen yang pernah kita lewati, ada juga momen lucu seperti ini. Kadang hal-hal sederhana dan sedikit konyol justru menjadi kenangan yang paling menyenangkan untuk diingat. Aku senang pernah punya momen seperti ini bareng kamu."
    },
    {
      title: "A Picture of Us",
      date: "",
      story: "Salah satu foto yang selalu punya tempat tersendiri buat aku. Bukan cuma karena kita ada di dalam satu frame, tapi karena foto ini mengingatkan aku bahwa pernah ada kita, dengan cerita dan kebahagiaan kita sendiri."
    },
    {
      title: "Another Favorite Picture",
      date: "",
      story: "Aku suka foto ini karena ada kamu dan aku di dalamnya. Mungkin kelihatannya sederhana, tapi bisa melihat kita bersama seperti ini selalu membuat aku tersenyum. Ada banyak hal kecil yang sekarang justru terasa begitu berharga."
    },
    {
      title: "One More Memory of Us",
      date: "",
      story: "Kalau melihat foto ini, aku jadi ingat betapa berharganya momen-momen sederhana yang pernah kita punya. Aku nggak tahu apakah kamu masih mengingat semuanya, tapi aku akan tetap menyimpan kenangan ini baik-baik."
    },
    {
      title: "The Prettiest View",
      date: "",
      story: "Jujur, aku nggak pernah bosan melihat kamu. Entah dari senyum kamu, ekspresi wajah kamu, atau hal-hal kecil yang mungkin nggak kamu sadari. Buat aku, kamu selalu punya cara sendiri untuk terlihat cantik. Kalau ditanya foto mana yang paling aku suka, mungkin salah satunya adalah foto ini. Karena melihat kamu seperti ini selalu jadi hal yang menyenangkan buat aku."
    }
  ];

  function setText(element, value) {
    if (!element) return;

    if (typeof value === "string" && value.trim()) {
      element.textContent = value;
      element.hidden = false;
    } else {
      element.textContent = "";
      element.hidden = true;
    }
  }

  function setupMemoryCards() {
    cards.forEach(function (card, index) {
      var memory = memories[index];

      if (!memory) return;

      var image = card.querySelector("img");
      var title = card.querySelector("h3");
      var date = card.querySelector("time");
      var story = card.querySelector("figcaption p:last-child");

      setText(title, memory.title);
      setText(date, memory.date);

      if (date && date.parentElement) {
        date.parentElement.hidden = !memory.date;
      }

      setText(story, memory.story);

      if (image) {
        image.addEventListener("error", function () {
          image.classList.add("image-missing");
          image.alt = "Foto kenangan " + (index + 1) + " belum tersedia";
        }, { once: true });

        image.addEventListener("load", function () {
          image.classList.remove("image-missing");
        }, { once: true });
      }

      card.setAttribute("data-memory-index", String(index + 1));
    });
  }

  setupMemoryCards();
})();
