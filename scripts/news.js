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
  release: "Release",
  news: "Project news",
  research: "Research",
};

function classifyPost(post) {
  const data = (post && post.data) || post || {};
  const explicit = data.kind;
  if (explicit && KIND_LABELS[explicit]) return explicit;

  const tags = data.tags || [];
  if (Array.isArray(tags) && tags.includes("discoveries")) return "research";

  const title = String(data.title || "");
  const slug = String((post && post.fileSlug) || data.fileSlug || "");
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
  if (Number.isNaN(d.getTime())) return { dateISO: "", dateShort: "", dateFull: "" };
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

function estimateReadingMinutes(html) {
  const plain = String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .trim();
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function describePost(post) {
  if (!post) return null;
  const data = post.data || {};
  const kind = classifyPost(post);
  const dates = formatDates(post.date || data.date);
  return {
    url: post.url || "",
    title: data.title || "",
    summary: data.summary || "",
    ecosystem: data.ecosystem || "",
    packageName: data.packageName || "",
    kind,
    kindLabel: KIND_LABELS[kind],
    dateISO: dates.dateISO,
    dateShort: dates.dateShort,
    dateFull: dates.dateFull,
  };
}

function buildNewsFeed(posts) {
  const list = posts || [];
  const counts = {
    all: list.length,
    release: 0,
    news: 0,
    research: 0,
  };

  const items = list.map((post, index) => {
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
}

function buildPostContext(posts, page, data, contentHtml) {
  const list = Array.isArray(posts) ? posts : [];
  const pageUrl = page && page.url;
  const index = pageUrl ? list.findIndex((p) => p && p.url === pageUrl) : -1;

  const current = index >= 0
    ? describePost(list[index])
    : describePost({
        url: pageUrl || "",
        fileSlug: page && page.fileSlug,
        date: (page && page.date) || (data && data.date),
        data: data || {},
      });

  // collections.posts is sorted newest-first: index - 1 is newer, index + 1 is older.
  const newer = index > 0 ? describePost(list[index - 1]) : null;
  const older = index >= 0 && index < list.length - 1 ? describePost(list[index + 1]) : null;

  return {
    current,
    older,
    newer,
    totalPosts: list.length,
    readingMinutes: estimateReadingMinutes(contentHtml),
  };
}

module.exports = {
  MONTHS,
  SHORT_MONTHS,
  KIND_LABELS,
  classifyPost,
  formatDates,
  formatMonthGroup,
  estimateReadingMinutes,
  describePost,
  buildNewsFeed,
  buildPostContext,
};
