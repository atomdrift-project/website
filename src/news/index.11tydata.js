"use strict";

const news = require("../../scripts/news.js");

module.exports = {
  eleventyComputed: {
    newsFeed: (data) => {
      const posts = (data.collections && data.collections.posts) || [];
      return news.buildNewsFeed(posts);
    },
  },
};
