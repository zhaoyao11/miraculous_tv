module.exports = {
  '*.{ts,js,vue}': ['eslint --fix'],
  '*.{css,scss,vue}': ['stylelint --fix'],
  '*.{ts,js,vue,css,scss,json,md}': ['prettier --write'],
};
