const query = new URLSearchParams(location.search);
if (query.has('hd2d-preview')) void import('./star/hd2d/preview');
else if (query.has('style-preview')) void import('./star/style-preview');
else if (query.has('editor')) void import('./map-editor');
else if (query.has('legacy') || query.has('preview')) void import('./main');
else if (query.has('atlas')) void import('./star/editor');
else void import('./star/play');
