/* Minimal runtime for the Astro prototype.
   Renders a template that uses {{holes}}, <sc-if value> and <sc-for list as>,
   with onClick / onChange / onSubmit handlers and ref callbacks, then patches the
   live DOM in place so inputs keep focus while you type. */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g;
  var SINGLE = /^\s*\{\{\s*([\w$.]+)\s*\}\}\s*$/;
  var nextId = 0;

  function lookup(path, scope) {
    var parts = path.split('.'), v, found = false;
    for (var i = 0; i < scope.length; i++) {
      if (scope[i] && Object.prototype.hasOwnProperty.call(scope[i], parts[0])) { v = scope[i][parts[0]]; found = true; break; }
    }
    if (!found) return undefined;
    for (var j = 1; j < parts.length; j++) { if (v == null) return undefined; v = v[parts[j]]; }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (m, p) { var v = lookup(p, scope); return v == null || v === false ? '' : String(v); });
  }
  function value(str, scope) {
    var m = str.match(SINGLE);
    return m ? lookup(m[1], scope) : interp(str, scope);
  }
  function idOf(node) { if (!node.__dcid) node.__dcid = 'n' + (++nextId); return node.__dcid; }

  function build(node, scope, out, path) {
    if (node.nodeType === 3) { out.push({ t: '#', v: interp(node.nodeValue, scope), k: idOf(node) + path }); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'helmet' || tag === 'script') return;
    var kids = node.childNodes, i;
    if (tag === 'sc-if') {
      if (value(node.getAttribute('value') || '', scope)) for (i = 0; i < kids.length; i++) build(kids[i], scope, out, path);
      return;
    }
    if (tag === 'sc-for') {
      var list = value(node.getAttribute('list') || '', scope) || [], as = node.getAttribute('as') || 'item';
      for (var n = 0; n < list.length; n++) {
        var frame = {}; frame[as] = list[n]; frame.$index = n;
        var sc = [frame].concat(scope);
        for (i = 0; i < kids.length; i++) build(kids[i], sc, out, path + '/' + idOf(node) + ':' + n);
      }
      return;
    }
    var v = { t: tag, ns: node.namespaceURI, a: {}, ev: {}, p: {}, ref: null, c: [], k: idOf(node) + path };
    var formField = tag === 'input' || tag === 'textarea' || tag === 'select';
    var type = (node.getAttribute('type') || '').toLowerCase();
    for (i = 0; i < node.attributes.length; i++) {
      var at = node.attributes[i], name = at.name, lname = name.toLowerCase(), raw = at.value;
      if (lname.indexOf('hint-') === 0) continue;
      if (lname === 'ref') { v.ref = value(raw, scope); continue; }
      if (lname.length > 2 && lname.indexOf('on') === 0) {
        var fn = value(raw, scope);
        if (typeof fn !== 'function') continue;
        var ev = lname.slice(2);
        if (ev === 'change' && formField && type !== 'checkbox' && type !== 'radio') {
          v.ev.input = fn;
          if (type === 'date' || type === 'time') v.ev.change = fn;
        } else v.ev[ev] = fn;
        continue;
      }
      if (formField && (lname === 'value' || lname === 'checked')) { v.p[lname] = value(raw, scope); continue; }
      var val = value(raw, scope);
      if (val == null || val === false || typeof val === 'function') continue;
      v.a[name] = val === true ? '' : String(val);
    }
    for (i = 0; i < kids.length; i++) build(kids[i], scope, v.c, path);
    out.push(v);
  }

  function create(v, refs) {
    if (v.t === '#') { v.d = document.createTextNode(v.v); return v.d; }
    var el = v.ns === SVGNS ? document.createElementNS(SVGNS, v.t) : document.createElement(v.t);
    v.d = el;
    apply(el, { a: {}, ev: {}, p: {} }, v, refs);
    for (var i = 0; i < v.c.length; i++) el.appendChild(create(v.c[i], refs));
    return el;
  }

  function apply(el, ov, v, refs) {
    var k;
    for (k in ov.a) if (!(k in v.a)) el.removeAttribute(k);
    for (k in v.a) if (ov.a[k] !== v.a[k]) el.setAttribute(k, v.a[k]);
    el.__h = v.ev;
    if (!el.__bound) el.__bound = {};
    for (k in v.ev) {
      if (!el.__bound[k]) {
        el.__bound[k] = true;
        (function (type) { el.addEventListener(type, function (e) { var h = el.__h && el.__h[type]; if (h) h(e); }); })(k);
      }
    }
    if ('value' in v.p) { var nv = v.p.value == null ? '' : String(v.p.value); if (el.value !== nv) el.value = nv; }
    if ('checked' in v.p) el.checked = !!v.p.checked;
    if (typeof v.ref === 'function') refs.push([v.ref, el]);
  }

  function patch(ov, nv, refs) {
    nv.d = ov.d;
    if (nv.t === '#') { if (ov.v !== nv.v) nv.d.nodeValue = nv.v; return; }
    apply(nv.d, ov, nv, refs);
    patchChildren(nv.d, ov.c, nv.c, refs);
  }

  function patchChildren(parent, oldC, newC, refs) {
    var old = new Map(), i, m;
    for (i = 0; i < oldC.length; i++) old.set(oldC[i].k, oldC[i]);
    var reuse = new Set();
    for (i = 0; i < newC.length; i++) { m = old.get(newC[i].k); if (m && m.t === newC[i].t && m.ns === newC[i].ns) reuse.add(m); }
    for (i = 0; i < oldC.length; i++) if (!reuse.has(oldC[i]) && oldC[i].d && oldC[i].d.parentNode === parent) parent.removeChild(oldC[i].d);
    var ref = parent.firstChild;
    for (i = 0; i < newC.length; i++) {
      var nv = newC[i], dom;
      m = old.get(nv.k);
      if (m && reuse.has(m)) { patch(m, nv, refs); dom = nv.d; } else dom = create(nv, refs);
      if (dom === ref) ref = ref.nextSibling; else parent.insertBefore(dom, ref);
    }
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (partial) {
    var next = typeof partial === 'function' ? partial(this.state) : partial;
    if (!this.__pending) {
      this.__pending = true;
      this.__prev = this.state;
      var self = this;
      Promise.resolve().then(function () { self.__flush(); });
    }
    this.state = Object.assign({}, this.state, next);
  };
  DCLogic.prototype.__flush = function () {
    this.__pending = false;
    var prev = this.__prev;
    this.__render();
    if (this.componentDidUpdate) this.componentDidUpdate(this.props, prev);
  };

  function mount(tpl, Comp, props, container) {
    var c = new Comp(props || {});
    var vtree = [];
    c.__render = function () {
      var vals = c.renderVals(), out = [], refs = [], kids = tpl.content.childNodes;
      for (var i = 0; i < kids.length; i++) build(kids[i], [vals], out, '');
      patchChildren(container, vtree, out, refs);
      vtree = out;
      for (var r = 0; r < refs.length; r++) refs[r][0](refs[r][1]);
    };
    c.__render();
    if (c.componentDidMount) c.componentDidMount();
    return c;
  }

  window.DCLogic = DCLogic;
  window.DC = { mount: mount };
})();
