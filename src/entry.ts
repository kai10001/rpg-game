const query = new URLSearchParams(location.search);
if (query.has('editor')) void import('./map-editor');
else if (query.has('legacy') || query.has('preview')) void import('./main');
else if (query.has('atlas')) void import('./star/editor');
else void import('./star/play');
