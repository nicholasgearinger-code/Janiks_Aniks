/* Unified annual merchandising schedule for homepage, navigation, and seasonal grid.
   Store-local Philippine dates ensure the same rotation for all visitors. */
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
      label: 'Explore the Christmas Collection',
      description: 'Festive favorites, thoughtful gifts, and a little holiday magic.'
    }
  };

  const cardDetails = {
    valentines: { title: "Valentine's Collection", description: 'Sweetheart gifts and lovely little surprises', image: 'images/Kawaii%20Valentine%20Heart%20Badge.png' },
    spring: { title: 'Spring Collection', description: 'Fresh colors and cheerful favorites', image: 'images/Pastel%20Green%20Bunny%20Tulip%20Sticker.png' },
    summer: { title: 'Summer Collection', description: 'Sunny treats and playful treasures', image: 'images/Peachy%20Sunshine%20Summer%20Sticker.png' },
    fall: { title: 'Fall Collection', description: 'Cozy autumn favorites', image: 'images/Kawaii%20Pumpkin%20Scarf%20Badge%20Sticker.png' },
    halloween: { title: 'Halloween Collection', description: 'Spooky-cute surprises and little treats', image: 'images/Kawaii%20Pumpkin%20Candy%20Scalloped%20Sticker.png' },
    christmas: { title: 'Christmas Collection', description: 'Festive gifts and holiday favorites', image: 'images/Kawaii%20Santa%20Holly%20Holiday%20Sticker.png' }
  };

  // Retail seasonal dates are evaluated in the store's Asia/Manila timezone.
  function storeDate() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone:'Asia/Manila', month:'numeric', day:'numeric' }).formatToParts(new Date());
      return {month:Number(parts.find(p=>p.type==='month').value), day:Number(parts.find(p=>p.type==='day').value)};
    } catch (error) {
      const d=new Date(); return {month:d.getMonth()+1, day:d.getDate()};
    }
  }
  function selectedSeason(month,day) {
    // Exact annual merchandising calendar (all dates inclusive):
    // Christmas Dec 1–Jan 14; Valentine's Jan 15–Feb 14;
    // no featured promotion Feb 15–28/29; Spring Mar–May; Summer Jun–Aug;
    // Fall Sep and Nov; Halloween Oct.
    if (month===12 || (month===1 && day<=14)) return 'christmas';
    if ((month===1 && day>=15) || (month===2 && day<=14)) return 'valentines';
    if (month===2) return null;
    if (month>=3 && month<=5) return 'spring';
    if (month>=6 && month<=8) return 'summer';
    if (month===9 || month===11) return 'fall';
    if (month===10) return 'halloween';
    return null;
  }

  function update() {
    const date=storeDate();
    const season=selectedSeason(date.month,date.day);
    // Active seasonal promotion stays on the homepage and nav, not in the grid.
    // During February's unassigned period, show every collection in the grid.
    document.querySelectorAll('.seasonal-page .season-card').forEach(card=>{
      card.hidden=Boolean(season && card.classList.contains(season));
    });
    document.querySelectorAll('#primary-nav a[data-nav="fall"]').forEach(nav=>{
      if (!season) {
        nav.style.setProperty('display','none','important');
        nav.removeAttribute('data-featured-season');
        return;
      }
      nav.style.removeProperty('display');
      const image=nav.querySelector('img.nav-sticker');
      const label=nav.querySelector('span');
      const details=cardDetails[season];
      nav.href=promotions[season].href;
      nav.dataset.featuredSeason=season;
      if(image && image.getAttribute('src')!==details.image)image.src=details.image;
      if(label)label.textContent=season==='christmas'?'Christmas':details.title;
    });
    if (link && description && banner) {
      if (season) {
        const promotion=promotions[season];
        link.href=promotion.href;
        link.textContent=promotion.label;
        description.textContent=promotion.description;
        banner.dataset.featuredSeason=season;
      } else {
        link.href='seasonal.html';
        link.textContent='Explore Seasonal Collections';
        description.textContent='Explore every season’s sweet finds and colorful little surprises.';
        delete banner.dataset.featuredSeason;
      }
    }
    if (featuredCard) {
      if (!season) {
        featuredCard.style.setProperty('display','none','important');
        featuredCard.removeAttribute('data-featured-season');
      } else {
        featuredCard.style.removeProperty('display');
        const card=cardDetails[season],promotion=promotions[season];
        const image=featuredCard.querySelector('img.card-icon');
        const heading=featuredCard.querySelector('strong');
        const detail=featuredCard.querySelector('small');
        featuredCard.href=promotion.href;
        featuredCard.dataset.featuredSeason=season;
        if(image && image.getAttribute('src')!==card.image)image.src=card.image;
        if(heading)heading.textContent=card.title;
        if(detail)detail.textContent=card.description;
      }
    }
  }

  update();
  // Re-evaluate periodically for pages left open across the date boundary.
  window.setInterval(update, 60 * 60 * 1000);
})();
