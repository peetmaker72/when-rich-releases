/*! When rich (c) 2026 Peetmaker. All rights reserved. Copying, modifying or re-publishing this code is not allowed. WhenRich-Peetmaker-29fc495b5162e495 */
// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: () => globalThis.Math,
      AC: Function.prototype.call.bind(DataView.prototype.setInt32),
      AD: x0 => x0.visualViewport,
      AE: x0 => globalThis.parseFloat(x0),
      AF: x0 => x0.bottom,
      AG: x0 => x0.status,
      AH: x0 => x0.selectionDirection,
      AI: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      AJ: x0 => x0.imageBitmaps,
      AK: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      AL: (o) => Array.isArray(o) || o instanceof Array,
      AM: (x0,x1) => ({files: x0,text: x1}),
      AN: x0 => x0.disconnect(),
      B: s => printToConsole(s),
      BB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      BC: Function.prototype.call.bind(DataView.prototype.setUint32),
      BD: x0 => x0.devicePixelRatio,
      BE: (x0,x1) => x0.getComputedStyle(x1),
      BF: x0 => x0.right,
      BG: x0 => x0.cancel(),
      BH: x0 => x0.selectionStart,
      BI: x0 => x0.v8BreakIterator,
      BJ: (x0,x1) => { x0.height = x1 },
      BK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BL: (o, t) => typeof o === t,
      BM: (o, a) => o + a,
      BN: (x0,x1) => { x0.src = x1 },
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: b => !!b,
      CC: Function.prototype.call.bind(DataView.prototype.setInt16),
      CD: x0 => x0.height,
      CE: x0 => x0.documentElement,
      CF: x0 => x0.clientY,
      CG: x0 => x0.getReader(),
      CH: x0 => x0.selectionEnd,
      CI: () => globalThis.Intl,
      CJ: (x0,x1) => { x0.width = x1 },
      CK: () => new XMLHttpRequest(),
      CL: x0 => x0.data,
      CM: x0 => x0.children,
      CN: x0 => x0.pause(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: () => globalThis.document,
      DC: Function.prototype.call.bind(DataView.prototype.setUint16),
      DD: x0 => x0.width,
      DE: x0 => x0.computedStyleMap(),
      DF: x0 => x0.clientX,
      DG: x0 => x0.read(),
      DH: (x0,x1) => { x0.name = x1 },
      DI: (x0,x1) => x0.segment(x1),
      DJ: x0 => x0.convertToBlob(),
      DK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      DL: x0 => x0.port1,
      DM: (x0,x1) => { x0.display = x1 },
      DN: x0 => x0.currentTime,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EC: Function.prototype.call.bind(DataView.prototype.setUint8),
      ED: x0 => x0.screen,
      EE: (x0,x1) => x0.get(x1),
      EF: x0 => x0.changedTouches,
      EG: x0 => x0.value,
      EH: (x0,x1) => { x0.placeholder = x1 },
      EI: x0 => x0.index,
      EJ: (x0,x1,x2) => new ImageData(x0,x1,x2),
      EK: x0 => x0.send(),
      EL: (x0,x1) => new SharedWorker(x0,x1),
      EM: x0 => x0.style,
      EN: (x0,x1) => { x0.loop = x1 },
      F: () => new Error().stack,
      FB: (x0,x1) => x0.focus(x1),
      FC: Function.prototype.call.bind(DataView.prototype.setInt8),
      FD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      FE: (o, p) => p in o,
      FF: x0 => x0.key,
      FG: x0 => x0.done,
      FH: (x0,x1) => { x0.autocomplete = x1 },
      FI: x0 => x0.next(),
      FJ: (x0,x1) => x0.getContext(x1),
      FK: x0 => x0.type,
      FL: x0 => new Worker(x0),
      FM: () => ({}),
      FN: x0 => x0.resume(),
      G: s => JSON.stringify(s),
      GB: () => ({}),
      GC: Function.prototype.call.bind(DataView.prototype.getInt8),
      GD: x0 => x0.tabIndex,
      GE: (x0,x1) => { x0.textContent = x1 },
      GF: x0 => x0.identifier,
      GG: x0 => x0.body,
      GH: (x0,x1) => { x0.type = x1 },
      GI: x0 => x0.value,
      GJ: (x0,x1) => new OffscreenCanvas(x0,x1),
      GK: x0 => x0.response,
      GL: (x0,x1,x2) => x0.postMessage(x1,x2),
      GM: (x0,x1) => { x0.type = x1 },
      GN: x0 => x0.play(),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (o, p, v) => o[p] = v,
      HC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      HD: (x0,x1) => x0.contains(x1),
      HE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HF: x0 => x0.touches,
      HG: x0 => x0.headers,
      HH: (x0,x1) => { x0.name = x1 },
      HI: x0 => x0.done,
      HJ: x0 => x0.allocationSize(),
      HK: (x0,x1) => { x0.responseType = x1 },
      HL: (x0,x1) => { x0.onerror = x1 },
      HM: x0 => x0.userAgent,
      HN: (x0,x1) => { x0.currentTime = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: () => [],
      IC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.activeElement,
      IE: x0 => x0.matches,
      IF: x0 => x0.pressure,
      IG: x0 => x0.signal,
      IH: (x0,x1) => { x0.placeholder = x1 },
      II: (o, m, a) => o[m].apply(o, a),
      IJ: (x0,x1) => x0.copyTo(x1),
      IK: x0 => x0.vendor,
      IL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IM: (x0,x1) => x0.getItem(x1),
      IN: x0 => x0.state,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (a, i) => a.push(i),
      JC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.parentNode,
      JE: (x0,x1) => x0.matchMedia(x1),
      JF: x0 => x0.tiltY,
      JG: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      JH: (x0,x1) => { x0.scrollTop = x1 },
      JI: x0 => x0.iterator,
      JJ: (x0,x1) => { x0.height = x1 },
      JK: x0 => x0.navigator,
      JL: (x0,x1,x2) => x0.postMessage(x1,x2),
      JM: x0 => x0.localStorage,
      JN: () => new AudioContext(),
      K: o => o,
      KB: x0 => new Int8Array(x0),
      KC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.tagName,
      KE: x0 => x0.matches,
      KF: x0 => x0.tiltX,
      KG: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      KH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      KI: () => globalThis.Symbol,
      KJ: (x0,x1) => { x0.width = x1 },
      KK: () => globalThis.window,
      KL: x0 => x0.port,
      KM: (x0,x1) => x0.key(x1),
      KN: (x0,x1) => x0.createMediaElementSource(x1),
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      LC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.target,
      LE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      LF: x0 => x0.pointerType,
      LG: (map, o, v) => map.set(o, v),
      LH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      LI: (x0,x1) => new Intl.Segmenter(x0,x1),
      LJ: (x0,x1) => x0.toDataURL(x1),
      LK: () => new Headers(),
      LL: (x0,x1) => { x0.onerror = x1 },
      LM: x0 => x0.length,
      LN: x0 => x0.createGain(),
      M: x0 => x0.index,
      MB: x0 => new Uint8Array(x0),
      MC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.clientY,
      ME: f => f.dartFunction,
      MF: x0 => x0.pointerId,
      MG: () => new WeakMap(),
      MH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      MI: x0 => x0.Segmenter,
      MJ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      MK: (x0,x1,x2) => x0.append(x1,x2),
      ML: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MM: (x0,x1) => x0.removeItem(x1),
      MN: x0 => x0.createStereoPanner(),
      N: o => String(o),
      NB: x0 => new Uint8ClampedArray(x0),
      NC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      ND: x0 => x0.clientX,
      NE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NF: x0 => x0.getCoalescedEvents(),
      NG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      NH: x0 => x0.keyCode,
      NI: x0 => x0.buffer,
      NJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      NK: (x0,x1,x2,x3) => ({method: x0,headers: x1,body: x2,mode: x3}),
      NL: (d, precision) => d.toPrecision(precision),
      NM: (x0,x1,x2) => x0.setItem(x1,x2),
      NN: (x0,x1) => x0.connect(x1),
      O: o => o === undefined,
      OB: x0 => new Int16Array(x0),
      OC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      OE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      OF: s => s.trimLeft(),
      OG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      OH: (x0,x1) => x0.scrollIntoView(x1),
      OI: x0 => x0.wasmMemory,
      OJ: (x0,x1) => x0.getContext(x1),
      OK: (x0,x1,x2) => x0.fetch(x1,x2),
      OL: (a, i) => a.splice(i, 1)[0],
      OM: (x0,x1) => x0.querySelector(x1),
      ON: x0 => x0.load(),
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      PD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      PE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      PF: s => s.toUpperCase(),
      PG: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      PH: x0 => x0.multiViewEnabled,
      PI: () => globalThis.window._flutter_skwasmInstance,
      PJ: x0 => x0.displayHeight,
      PK: x0 => globalThis.URL.createObjectURL(x0),
      PL: (a, l) => a.length = l,
      PM: (x0,x1) => { x0.id = x1 },
      PN: x0 => x0.destination,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint16Array(x0),
      QC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      QD: (x0,x1) => x0.closest(x1),
      QE: (o, i) => o[i],
      QF: x0 => x0.pop(),
      QG: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      QH: (x0,x1) => x0.replaceWith(x1),
      QI: () => new TextDecoder(),
      QJ: x0 => x0.format,
      QK: x0 => ({type: x0}),
      QL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QN: (x0,x1) => { x0.value = x1 },
      R: o => o,
      RB: x0 => new Int32Array(x0),
      RC: (x0,x1) => x0.querySelector(x1),
      RD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      RE: o => o.length,
      RF: x0 => x0.flags,
      RG: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      RH: (x0,x1) => { x0.className = x1 },
      RI: (map, o) => map.get(o),
      RJ: x0 => x0.height,
      RK: (x0,x1) => new Blob(x0,x1),
      RL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RM: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      RN: x0 => x0.gain,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.item(x1),
      SD: (handle) => clearTimeout(handle),
      SE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      SF: (a, s) => a.join(s),
      SG: o => o.byteLength,
      SH: (x0,x1) => { x0.tabIndex = x1 },
      SI: x0 => x0.debugSkipFontRetryDelay,
      SJ: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      SK: x0 => x0.naturalHeight,
      SL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SM: x0 => x0.size,
      SN: x0 => x0.code,
      T: o => o instanceof RegExp,
      TB: x0 => new Uint32Array(x0),
      TC: x0 => x0.length,
      TD: x0 => x0.maxTouchPoints,
      TE: x0 => x0.language,
      TF: (x0,x1) => x0.error(x1),
      TG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      TH: (x0,x1) => { x0.action = x1 },
      TI: (x0,x1,x2) => x0.set(x1,x2),
      TJ: x0 => x0.data,
      TK: x0 => x0.naturalWidth,
      TL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TM: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      TN: x0 => x0.message,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float32Array(x0),
      UC: (x0,x1) => x0.querySelectorAll(x1),
      UD: x0 => x0.platform,
      UE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      UF: () => globalThis.console,
      UG: x0 => x0.history,
      UH: (x0,x1) => { x0.method = x1 },
      UI: x0 => x0.fontFallbackBaseUrl,
      UJ: x0 => x0.naturalHeight,
      UK: (x0,x1) => x0.createElement(x1),
      UL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UM: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      UN: x0 => x0.error,
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.getAttribute(x1),
      VD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      VE: () => globalThis.window.FinalizationRegistry,
      VF: s => s.trimRight(),
      VG: x0 => x0.search,
      VH: (x0,x1) => { x0.noValidate = x1 },
      VI: (handle) => clearInterval(handle),
      VJ: x0 => x0.naturalWidth,
      VK: (x0,x1) => { x0.pointerEvents = x1 },
      VL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VM: x0 => x0.height,
      VN: x0 => x0.duration,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new Float64Array(x0),
      WC: x0 => x0.remove(),
      WD: Date.now,
      WE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WF: x0 => x0.blur(),
      WG: x0 => x0.location,
      WH: x0 => x0.click(),
      WI: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      WJ: x0 => x0.displayWidth,
      WK: (x0,x1) => { x0.height = x1 },
      WL: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      WM: x0 => x0.width,
      WN: (x0,x1) => { x0.playbackRate = x1 },
      X: x0 => x0.dotAll,
      XB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      XC: (x0,x1) => x0.appendChild(x1),
      XD: (x0,x1) => x0.contains(x1),
      XE: x0 => new window.FinalizationRegistry(x0),
      XF: x0 => x0.button,
      XG: x0 => x0.pathname,
      XH: (x0,x1) => x0.getElementsByClassName(x1),
      XI: () => Date.now(),
      XJ: x0 => x0.width,
      XK: (x0,x1) => { x0.width = x1 },
      XL: x0 => x0.decode(),
      XM: (x0,x1) => x0.getContext(x1),
      XN: (x0,x1) => { x0.crossOrigin = x1 },
      Y: x0 => x0.unicode,
      YB: x0 => new ArrayBuffer(x0),
      YC: (x0,x1) => x0.append(x1),
      YD: (decoder, codeUnits) => decoder.decode(codeUnits),
      YE: (x0,x1) => x0.unregister(x1),
      YF: (x0,x1) => x0.prepend(x1),
      YG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      YH: (x0,x1) => x0.dispatchEvent(x1),
      YI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      YJ: x0 => x0.close(),
      YK: x0 => x0.style,
      YL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      YM: (x0,x1) => { x0.height = x1 },
      YN: (x0,x1) => { x0.preload = x1 },
      Z: x0 => x0.ignoreCase,
      ZB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      ZC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      ZD: () => new TextDecoder("utf-8", {fatal: true}),
      ZE: x0 => x0.preventDefault(),
      ZF: x0 => x0.parentElement,
      ZG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      ZH: (x0,x1) => x0.createEvent(x1),
      ZI: x0 => x0.id,
      ZJ: (o, p, v) => o[p] = v,
      ZK: (x0,x1) => { x0.src = x1 },
      ZL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZM: (x0,x1) => { x0.width = x1 },
      ZN: x0 => x0.extraAssets,
      a: x0 => x0.multiline,
      aB: (x0,x1,x2) => new DataView(x0,x1,x2),
      aC: x0 => x0.style,
      aD: () => new TextDecoder("utf-8", {fatal: false}),
      aE: x0 => x0.parent,
      aF: x0 => x0.innerHeight,
      aG: o => Object.keys(o),
      aH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      aI: x0 => x0.offsetHeight,
      aJ: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      aK: () => globalThis.document,
      aL: (x0,x1,x2) => x0.addEventListener(x1,x2),
      aM: x0 => x0.height,
      aN: x0 => x0.fontManifest,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: (o, p) => o[p],
      bC: x0 => x0.debugShowSemanticsNodes,
      bD: (a, i, v) => a[i] = v,
      bE: x0 => x0.timeStamp,
      bF: x0 => x0.innerWidth,
      bG: x0 => x0.state,
      bH: x0 => x0.readText(),
      bI: x0 => x0.offsetWidth,
      bJ: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      bK: x0 => x0.src,
      bL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bM: x0 => x0.width,
      bN: x0 => x0.assetManifest,
      c: () => globalThis.Promise.resolve(),
      cB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      cC: (x0,x1) => x0.warn(x1),
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: (x0,x1) => x0.hasAttribute(x1),
      cF: x0 => x0.height,
      cG: x0 => x0.hash,
      cH: x0 => x0.clipboard,
      cI: x0 => x0.stopPropagation(),
      cJ: (x0,x1) => x0.createImageBitmap(x1),
      cK: x0 => ({type: x0}),
      cL: x0 => x0.send(),
      cM: (x0,x1) => { x0.src = x1 },
      cN: x0 => x0.buildConfig,
      d: (x0,x1) => x0.then(x1),
      dB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      dC: x0 => x0.console,
      dD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      dE: x0 => x0.type,
      dF: x0 => x0.width,
      dG: x0 => x0.state,
      dH: (x0,x1) => x0.writeText(x1),
      dI: x0 => x0.disabled,
      dJ: x0 => new Blob(x0),
      dK: (x0,x1,x2) => new File(x0,x1,x2),
      dL: x0 => x0.status,
      dM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dN: x0 => x0.length,
      e: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      eB: o => o.byteOffset,
      eC: () => globalThis.window,
      eD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      eE: (x0,x1) => x0.getModifierState(x1),
      eF: x0 => x0.clientHeight,
      eG: (x0,x1) => x0.go(x1),
      eH: x0 => x0.unlock(),
      eI: (x0,x1) => { x0.min = x1 },
      eJ: x0 => x0.close(),
      eK: x0 => ({files: x0}),
      eL: x0 => x0.response,
      eM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eN: x0 => x0.getReader(),
      f: (x0,x1) => x0.didCreateEngineInitializer(x1),
      fB: o => o.buffer,
      fC: (o, c) => o instanceof c,
      fD: (s) => +s,
      fE: x0 => x0.buttons,
      fF: x0 => x0.clientWidth,
      fG: (x0,x1) => x0.querySelectorAll(x1),
      fH: (x0,x1) => x0.lock(x1),
      fI: (x0,x1) => { x0.max = x1 },
      fJ: (x0,x1) => { x0.src = x1 },
      fK: (x0,x1) => ({files: x0,title: x1}),
      fL: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      fM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fN: x0 => x0.value,
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: Function.prototype.call.bind(DataView.prototype.getUint8),
      gC: (x0,x1) => x0[x1],
      gD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      gE: x0 => x0.ctrlKey,
      gF: x0 => x0.isConnected,
      gG: (x0,x1) => x0.requestAnimationFrame(x1),
      gH: x0 => x0.orientation,
      gI: (x0,x1) => { x0.disabled = x1 },
      gJ: x0 => x0.duration,
      gK: (x0,x1) => x0.canShare(x1),
      gL: (x0,x1) => { x0.responseType = x1 },
      gM: (x0,x1) => { x0.onerror = x1 },
      gN: x0 => x0.done,
      h: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      hB: (b, o) => new DataView(b, o),
      hC: x0 => x0.length,
      hD: s => s.trim(),
      hE: x0 => x0.getBoundingClientRect(),
      hF: x0 => x0.head,
      hG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hH: (x0,x1) => x0.querySelector(x1),
      hI: (x0,x1) => { x0.scrollLeft = x1 },
      hJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      hK: (x0,x1) => x0.share(x1),
      hL: () => new XMLHttpRequest(),
      hM: (x0,x1) => { x0.oncancel = x1 },
      hN: x0 => x0.read(),
      i: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      iB: (b, o, l) => new DataView(b, o, l),
      iC: (string, token) => string.split(token),
      iD: x0 => x0.classList,
      iE: x0 => x0.y,
      iF: (x0,x1) => { x0.content = x1 },
      iG: x0 => x0.now(),
      iH: (x0,x1) => { x0.title = x1 },
      iI: (x0,x1) => { x0.spellcheck = x1 },
      iJ: (x0,x1) => x0.decode(x1),
      iK: (x0,x1) => x0.append(x1),
      iL: x0 => x0.canvasKitMaximumSurfaces,
      iM: (x0,x1) => { x0.onchange = x1 },
      iN: x0 => x0.body,
      j: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      jB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      jC: o => o instanceof Array,
      jD: x0 => x0.relatedTarget,
      jE: x0 => x0.x,
      jF: (x0,x1) => { x0.name = x1 },
      jG: x0 => x0.performance,
      jH: (x0,x1) => x0.vibrate(x1),
      jI: (x0,x1) => { x0.disabled = x1 },
      jJ: x0 => x0.image,
      jK: x0 => x0.click(),
      jL: x0 => x0.nextSibling,
      jM: x0 => x0.type,
      jN: x0 => x0.assetBase,
      k: x0 => new Promise(x0),
      kB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      kC: (a, i) => a[i],
      kD: x0 => x0.hasFocus(),
      kE: x0 => x0.top,
      kF: (x0,x1) => x0.removeChild(x1),
      kG: (d, digits) => d.toFixed(digits),
      kH: x0 => x0.arrayBuffer(),
      kI: (a, i) => a.splice(i, 1),
      kJ: x0 => x0.close(),
      kK: x0 => x0.remove(),
      kL: (x0,x1) => x0.debug(x1),
      kM: x0 => x0.lastModified,
      kN: x0 => x0.loader,
      l: (x0,x1,x2) => x0.call(x1,x2),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      lC: a => a.length,
      lD: x0 => x0.shiftKey,
      lE: x0 => x0.left,
      lF: x0 => x0.firstChild,
      lG: x0 => x0.maxHeight,
      lH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      lI: a => a.pop(),
      lJ: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      lK: x0 => globalThis.URL.revokeObjectURL(x0),
      lL: x0 => x0.hostElement,
      lM: x0 => x0.name,
      lN: () => globalThis._flutter,
      m: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      mB: (t, s) => t.set(s),
      mC: (x0,x1) => x0.test(x1),
      mD: x0 => x0.body,
      mE: x0 => x0.scrollTop,
      mF: x0 => x0.viewConstraints,
      mG: x0 => x0.maxWidth,
      mH: x0 => x0.status,
      mI: (x0,x1) => x0.getRandomValues(x1),
      mJ: x0 => new window.ImageDecoder(x0),
      mK: x0 => x0.body,
      mL: x0 => x0.location,
      mM: (x0,x1) => x0.item(x1),
      n: x0 => new Array(x0),
      nB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      nC: x0 => x0.userAgent,
      nD: x0 => x0.visibilityState,
      nE: x0 => x0.offsetTop,
      nF: x0 => x0.hostElement,
      nG: x0 => x0.minHeight,
      nH: (x0,x1) => x0.fetch(x1),
      nI: () => globalThis.crypto,
      nJ: x0 => x0.name,
      nK: () => globalThis.document,
      nL: (x0,x1) => x0.getModifierState(x1),
      nM: x0 => x0.length,
      o: o => [o],
      oB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      oC: x0 => x0.navigator,
      oD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      oE: x0 => x0.scrollLeft,
      oF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oG: x0 => x0.minWidth,
      oH: x0 => x0.content,
      oI: l => new DataView(new ArrayBuffer(l)),
      oJ: x0 => x0.repetitionCount,
      oK: (x0,x1) => { x0.download = x1 },
      oL: x0 => x0.metaKey,
      oM: x0 => x0.files,
      p: (o0, o1) => [o0, o1],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      pC: Function.prototype.call.bind(String.prototype.toLowerCase),
      pD: (a, l) => a.length = l,
      pE: x0 => x0.offsetLeft,
      pF: x0 => ({runApp: x0}),
      pG: (x0,x1) => x0.removeProperty(x1),
      pH: x0 => x0.document,
      pI: x0 => new WeakRef(x0),
      pJ: x0 => x0.frameCount,
      pK: (x0,x1) => { x0.href = x1 },
      pL: x0 => x0.altKey,
      pM: x0 => x0.target,
      q: (o0, o1, o2) => [o0, o1, o2],
      qB: Function.prototype.call.bind(DataView.prototype.getUint32),
      qC: Object.is,
      qD: x0 => x0.disconnect(),
      qE: x0 => x0.offsetParent,
      qF: x0 => x0.abort(),
      qG: (x0,x1) => x0.add(x1),
      qH: () => Date.now(),
      qI: x0 => x0.deref(),
      qJ: x0 => x0.selectedTrack,
      qK: (x0,x1) => x0.createElement(x1),
      qL: x0 => x0.ctrlKey,
      qM: (x0,x1) => x0.replaceChildren(x1),
      r: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      rC: x0 => x0.vendor,
      rD: x0 => new Intl.Locale(x0),
      rE: x0 => x0.offsetY,
      rF: () => new AbortController(),
      rG: x0 => x0.data,
      rH: () => typeof dartUseDateNowForTicks !== "undefined",
      rI: () => globalThis.WeakRef,
      rJ: x0 => x0.completed,
      rK: (x0,x1) => x0.error(x1),
      rL: x0 => x0.isComposing,
      rM: (x0,x1,x2) => x0.setAttribute(x1,x2),
      s: (x0,x1,x2) => { x0[x1] = x2 },
      sB: Function.prototype.call.bind(DataView.prototype.getInt32),
      sC: (x0,x1) => x0.createTextNode(x1),
      sD: x0 => x0.region,
      sE: x0 => x0.offsetX,
      sF: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      sG: (x0,x1) => x0.removeAttribute(x1),
      sH: () => 1000 * performance.now(),
      sI: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      sJ: x0 => x0.ready,
      sK: () => globalThis.console,
      sL: x0 => x0.code,
      sM: (x0,x1) => { x0.accept = x1 },
      t: (o, p) => o[p],
      tB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      tC: (x0,x1) => { x0.id = x1 },
      tD: x0 => x0.script,
      tE: (o, p, r) => o.replace(p, () => r),
      tF: (x0,x1) => globalThis.fetch(x0,x1),
      tG: (x0,x1) => { x0.value = x1 },
      tH: x0 => new Uint8Array(x0),
      tI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      tJ: x0 => x0.tracks,
      tK: () => new MessageChannel(),
      tL: x0 => x0.repeat,
      tM: (x0,x1) => { x0.multiple = x1 },
      u: () => globalThis,
      uB: o => o instanceof Uint16Array,
      uC: (x0,x1) => { x0.nonce = x1 },
      uD: x0 => x0.language,
      uE: (o, p, r) => o.replaceAll(p, () => r),
      uF: (x0,x1) => x0.get(x1),
      uG: (x0,x1) => { x0.value = x1 },
      uH: (x0,x1,x2) => x0.slice(x1,x2),
      uI: (a, s, e) => a.slice(s, e),
      uJ: () => globalThis.window.ImageDecoder,
      uK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uM: (x0,x1) => { x0.type = x1 },
      v: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vB: Function.prototype.call.bind(DataView.prototype.getUint16),
      vC: x0 => x0.nonce,
      vD: x0 => x0.languages,
      vE: x0 => x0.deltaMode,
      vF: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      vG: x0 => x0.value,
      vH: (x0,x1) => x0.decode(x1),
      vI: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      vJ: () => new FileReader(),
      vK: x0 => x0.port2,
      vL: (x0,x1) => ({title: x0,text: x1}),
      vM: (x0,x1) => x0.appendChild(x1),
      w: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wB: o => o instanceof Int16Array,
      wC: () => globalThis.window.flutterConfiguration,
      wD: (x0,x1) => x0.observe(x1),
      wE: x0 => x0.deltaY,
      wF: (x0,x1) => x0.forEach(x1),
      wG: x0 => x0.selectionDirection,
      wH: (x0,x1) => x0.adoptText(x1),
      wI: x0 => x0.arrayBuffer(),
      wJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      wK: (x0,x1) => { x0.onmessage = x1 },
      wL: x0 => ({text: x0}),
      wM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      x: (x0,x1) => ({addView: x0,removeView: x1}),
      xB: Function.prototype.call.bind(DataView.prototype.getInt16),
      xC: (x0,x1) => x0.attachShadow(x1),
      xD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      xE: x0 => x0.deltaX,
      xF: x0 => x0.name,
      xG: x0 => x0.selectionStart,
      xH: x0 => x0.first(),
      xI: (x0,x1) => x0.transferFromImageBitmap(x1),
      xJ: x0 => x0.result,
      xK: x0 => x0.close(),
      xL: x0 => x0.message,
      xM: (x0,x1,x2) => x0.addEventListener(x1,x2),
      y: (l, r) => l === r,
      yB: o => o instanceof Uint8ClampedArray,
      yC: (x0,x1) => x0.createElement(x1),
      yD: x0 => new ResizeObserver(x0),
      yE: x0 => x0.wheelDeltaY,
      yF: x0 => x0.statusText,
      yG: x0 => x0.selectionEnd,
      yH: x0 => x0.next(),
      yI: x0 => x0.rasterEndMilliseconds,
      yJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yK: x0 => globalThis.Object.keys(x0),
      yL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      yM: x0 => x0.message,
      z: x0 => x0.random(),
      zB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      zC: x0 => x0.scale,
      zD: (x0,x1) => x0.getPropertyValue(x1),
      zE: x0 => x0.wheelDeltaX,
      zF: x0 => x0.url,
      zG: x0 => x0.value,
      zH: x0 => x0.current(),
      zI: x0 => x0.rasterStartMilliseconds,
      zJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zK: x0 => x0.length,
      zL: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      zM: x0 => x0.close(),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
