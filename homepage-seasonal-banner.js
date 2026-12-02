/* Date-aware homepage seasonal collection banner.
   Uses store-local Philippine time, not visitor device time.
   Featured collection changes automatically on page load and when the date changes. */
(function () {
  'use strict';

  const banner = document.querySelector('.home-shortcut-banner.ja-stitched-banner');
  const link = banner?.querySelector('a.btn-primary');
  const description = banner?.querySelector('.ja-banner-inner > p:not(.ja-banner-kicker)');
  const featuredCard = document.getElementById('home-featured-season');

  const promotions = {
    valentines: {
      href: 'category.html?category=valentines',
      label: "Explore Valentine's collection",
      description: 'Sweetheart gifts, pretty bows, and little things to love.'
    },
    spring: {
      href: 'category.html?category=spring',
      label: 'Explore the spring collection',
      description: 'Fresh colors, cheerful finds, and sweet gifts for the season.'
    },
    summer: {
      href: 'category.html?category=summer',
      label: 'Explore the summer collection',
      description: 'Sunny colors, playful treasures, and bright little surprises.'
    },
    fall: {
      href: 'fall.html',
      label: 'Explore the fall collection',
      description: 'Cozy colors, charming finds, and sweet autumn favorites.'
    },
    halloween: {
      href: 'category.html?category=halloween',
      label: 'Explore the Halloween collection',
      description: 'A little spooky, a little sweet, and full of seasonal charm.'
    },
    christmas: {
      href: 'category.html?category=christmas',
      label: 'Explore the Christmas collection',
      description: 'Festive favorites, thoughtful gifts, and a little holiday magic.'
    }
  };

  const cardDetails = {
    valentines: { title: "Valentine's Collection", description: 'Sweetheart gifts and lovely little surprises', image: 'images/Kawaii%20Valentine%20Heart%20Sticker.png' },
    spring: { title: 'Spring Collection', description: 'Fresh colors and cheerful favorites', image: 'images/Janiks_Aniks_Spring_Bunny_Sticker.png' },
    summer: { title: 'Summer Collection', description: 'Sunny treats and playful treasures', image: 'images/Janiks_Aniks_Summer_Sun_Sticker.png' },
    fall: { title: 'Fall Collection', description: 'Cozy autumn favorites', image: 'images/Kawaii%20Pumpkin%20with%20Pink%20Bow%20and%20Scarf.png' },
    halloween: { title: 'Halloween Collection', description: 'Spooky-cute surprises and little treats', image: 'images/IMG_5050.png' },
    christmas: { title: 'Christmas Collection', description: 'Festive gifts and holiday favorites', image: 'images/IMG_6043.png' }
  };

  function monthInManila() {
    try {
      return Number(new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        month: 'numeric'
      }).format(new Date()));
    } catch (error) {
      return new Date().getMonth() + 1;
    }
  }

  function selectedSeason(month) {
    if (month === 1 || month === 2) return 'valentines';
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month === 9) return 'fall';
    if (month === 10) return 'halloween';
    return 'christmas'; // November and December
  }

  function update() {
    const season = selectedSeason(monthInManila());
    const promotion = promotions[season];
    if (link && description && banner) {
      link.href = promotion.href;
      link.textContent = promotion.label;
      description.textContent = promotion.description;
      banner.dataset.featuredSeason = season;
    }
    if (featuredCard) {
      const card = cardDetails[season];
      const image = featuredCard.querySelector('img.card-icon');
      const heading = featuredCard.querySelector('strong');
      const detail = featuredCard.querySelector('small');
      featuredCard.href = promotion.href;
      featuredCard.dataset.featuredSeason = season;
      if (image && image.getAttribute('src') !== card.image) image.src = card.image;
      if (heading) heading.textContent = card.title;
      if (detail) detail.textContent = card.description;
    }
  }

  update();
  // Re-evaluate periodically for pages left open across the date boundary.
  window.setInterval(update, 60 * 60 * 1000);
})();
