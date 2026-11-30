import { neuralPixels } from './fabricDraw';

/* Draws the fabric off the page's main thread, so the page never stalls while it works (it takes up to a second on
   a big screen). Asked with { id, w, h, ink, seed }; answers with the pixels, handed over without a copy. */
// eslint-disable-next-line no-restricted-globals
var scope = self;
scope.onmessage = function(e){
  var m = e.data, px = neuralPixels(m.w, m.h, m.ink, m.seed);
  scope.postMessage({ id:m.id, w:m.w, h:m.h, px:px }, [px.buffer]);
};
