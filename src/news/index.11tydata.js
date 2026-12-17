"use strict";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const KIND_LABELS = {
  "release": "Release",
  "news": "Project news",
  "research": "Research",
};

function classifyPost(post) {
  const explicit = post && post.data && post.data.kind;
  if (explicit && KIND_LABELS[explicit]) return explicit;

  const tags = (post && post.data && post.data.tags) || [];
  if (tags.includes("discoveries")) return "research";

  const title = String((post && post.data && post.data.title) || "");
  const slug = String((post && post.fileSlug) || "");
  if (/^this week at atomdrift/i.test(title) || /this-week/i.test(slug)) {
    return "news";
  }
  if (/\bv\d+(?:\.\d+)*\b|release/i.test(title) || /release/i.test(slug)) {
    return "release";
  }
  return "news";
}

function formatDates(date) {
  if (!date) return { dateISO: "", dateShort: "", dateFull: "" };
  const d = new Date(date);
  const year = d.getUTCFullYear();
  const monthIdx = d.getUTCMonth();
  const dayNum = d.getUTCDate();
  const monthPad = String(monthIdx + 1).padStart(2, "0");
  const dayPad = String(dayNum).padStart(2, "0");
  return {
    dateISO: `${year}-${monthPad}-${dayPad}`,
    dateShort: `${SHORT_MONTHS[monthIdx]} ${dayNum}`,
    dateFull: `${SHORT_MONTHS[monthIdx]} ${dayNum}, ${year}`,
  };
}

function formatMonthGroup(date) {
  const d = new Date(date);
  const year = String(d.getUTCFullYear());
  const monthIndex = d.getUTCMonth();
  const monthName = MONTHS[monthIndex];
  const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  return { key, monthName, year, label: `${monthName} ${year}` };
}

module.exports = {
  eleventyComputed: {
    newsFeed: (data) => {
      const posts = (data.collections && data.collections.posts) || [];
      const counts = {
        all: posts.length,
        release: 0,
        news: 0,
        research: 0,
      };

      const items = posts.map((post, index) => {
        const kind = classifyPost(post);
        counts[kind] += 1;
        const dates = formatDates(post.date);
        return {
          post,
          kind,
          kindLabel: KIND_LABELS[kind],
          dateISO: dates.dateISO,
          dateShort: dates.dateShort,
          dateFull: dates.dateFull,
          featured: index < 2,
        };
      });

      const featured = items.filter((item) => item.featured);
      const months = [];

      for (const item of items) {
        const group = formatMonthGroup(item.post.date);
        const last = months[months.length - 1];
        if (last && last.key === group.key) {
          last.items.push(item);
        } else {
          months.push({
            key: group.key,
            monthName: group.monthName,
            year: group.year,
            label: group.label,
            items: [item],
            allFeatured: false,
          });
        }
      }

      for (const month of months) {
        month.allFeatured = month.items.every((item) => item.featured);
      }

      return { counts, featured, months };
    },
  },
};
