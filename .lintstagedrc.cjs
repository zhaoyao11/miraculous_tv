module.exports = {
  '*.{ts,js,vue}': ['eslint --fix'],
  '*.{css,scss}': ['stylelint --fix'],
  '*.{ts,js,vue,css,scss,json,md}': ['prettier --write'],
};
