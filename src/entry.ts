if (new URLSearchParams(location.search).has('editor')) {
  void import('./map-editor');
} else {
  void import('./main');
}
