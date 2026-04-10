const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');

const url = "https://scholar.google.co.in/citations?hl=en&user=X_vjctwAAAAJ";
const pubsFilePath = path.join(__dirname, '../data/publications.json');
const impactFilePath = path.join(__dirname, '../data/scholar-impact.json');

async function fetchScholar() {
  console.log(`Fetching citations and impact data from: ${url}`);
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch Google Scholar profile: ${res.statusText}`);
    }
    const html = await res.text();
    const $ = cheerio.load(html);
    
    // 1. Publications (Merge existing short titles)
    let existingPubs = [];
    try {
      if (fs.existsSync(pubsFilePath)) {
        existingPubs = JSON.parse(fs.readFileSync(pubsFilePath, 'utf8'));
      }
    } catch(e) {}
    
    const existingTitleMap = {};
    for (const p of existingPubs) {
      if (p.long_title) {
        existingTitleMap[p.long_title] = p.title;
      }
    }

    const publications = [];
    $('.gsc_a_tr').each((i, el) => {
      const titleEl = $(el).find('.gsc_a_at');
      const longTitle = titleEl.text().trim();
      if (!longTitle) return;
      
      let link = titleEl.attr('href');
      if (link && !link.startsWith('http')) {
        link = 'https://scholar.google.co.in' + link;
      }
      
      const divs = $(el).find('.gsc_a_t .gs_gray');
      const venueInfo = $(divs[1]).text().trim();
      
      const yearStr = $(el).find('.gsc_a_y .gsc_a_h').text().trim();
      const year = parseInt(yearStr, 10);
      
      const title = existingTitleMap[longTitle] || longTitle;

      publications.push({
        title,
        ...(title !== longTitle && { long_title: longTitle }),
        journal: venueInfo,
        venue: venueInfo,
        year: isNaN(year) ? null : year,
        url: link || ""
      });
    });
    
    if (publications.length > 0) {
      fs.writeFileSync(pubsFilePath, JSON.stringify(publications, null, 2));
      console.log(`Updated ${publications.length} publications (Preserved existing short titles).`);
    }

    // 2. Metrics (Total Citations, h-index, i10-index)
    const metricsMap = {};
    $('#gsc_rsb_st tbody tr').each((i, el) => {
      const label = $(el).find('td.gsc_rsb_sc1 a').text().trim() || $(el).find('td.gsc_rsb_sc1').text().trim();
      const valueStr = $(el).find('td.gsc_rsb_std').first().text().trim();
      if (label && valueStr) {
        metricsMap[label] = parseInt(valueStr, 10);
      }
    });

    const metrics = [
      { label: "Citations", value: metricsMap["Citations"] || 0 },
      { label: "h-index", value: metricsMap["h-index"] || 0 },
      { label: "i10-index", value: metricsMap["i10-index"] || 0 }
    ];

    // 3. Yearly Chart
    const years = [];
    $('.gsc_g_t').each((i, el) => years.push($(el).text().trim()));
    
    const citationsList = [];
    $('.gsc_g_al').each((i, el) => citationsList.push($(el).text().trim()));

    let yearly = [];
    if (years.length === citationsList.length) {
      for (let i = 0; i < years.length; i++) {
        yearly.push({ year: parseInt(years[i], 10), citations: parseInt(citationsList[i], 10) });
      }
    } else {
      for (let i = 0; i < years.length; i++) {
        yearly.push({ year: parseInt(years[i], 10), citations: 0 }); // Default 0
      }
      const offset = years.length - citationsList.length;
      for (let i = 0; i < citationsList.length; i++) {
        if (i + offset >= 0 && i + offset < yearly.length) {
          yearly[i + offset].citations = parseInt(citationsList[i], 10);
        }
      }
    }

    const impactData = {
      metrics,
      yearly
    };

    fs.writeFileSync(impactFilePath, JSON.stringify(impactData, null, 2));
    console.log(`Updated impact metrics to ${impactFilePath}`);
    
  } catch (error) {
    console.error("Error updating Google Scholar data:", error.message);
    process.exit(1);
  }
}

fetchScholar();
