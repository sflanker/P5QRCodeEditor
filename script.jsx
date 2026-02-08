
const Sketch = reactP5;
const { Encoder, ErrorCorrectionLevel, QRByte, Decoder, Mode } = QRCode;

function qrEncode(text, errorCorrection) {
  let encoder = new Encoder({errorCorrectionLevel: (errorCorrection || ErrorCorrectionLevel.H)});
  encoder.write(new QRByte(text));
  encoder.make();
  return encoder.getMatrix();
}

function QRCodeInputs(props) {
  function handleChange(e) {
    props.setText(e.target.value);
  }

  function handleECChange(e) {
    console.log(`Setting error correction to ${e.target.value}`)
    props.setErrorCorrection(Number(e.target.value));
  }

  function applyInput() {
    console.log(`Generating QR code with error correction ${props.errorCorrection}`);
    let newData = qrEncode(props.text, props.errorCorrection);
    props.setData(newData);
  }

  return <form className="qr-code-inputs">
    <label>
      Text:
      <input type="text" value={props.text} onChange={handleChange} />
    </label>
    <label>
      Correction:
      <input type="text" value={props.errorCorrection} onChange={handleECChange} />
    </label>
    <button type="button" onClick={applyInput}>↻</button>
  </form>
}

let wtf = undefined;

function QRCodeDisplay(props) {
  const [p5Inst, setP5Inst] = React.useState(null);

  React.useEffect(
    () => {
      if (p5Inst) {
        p5Inst.redraw();
      }
    },
    [props.data]
  );
  
	const setup = (p, canvasParentRef) => {
		// use parent to render the canvas in this ref
		// (without that p5 will render the canvas outside of your component)
    if (wtf) {
      wtf.remove();
    }
		wtf = p.createCanvas(500, 500, p.SVG)
    wtf.parent(canvasParentRef);
    p.noLoop();
    setP5Inst(p);
	};

	const draw = (p) => {
		p.background(255);
    p.noStroke();
    p.fill('black');
    let s = Math.floor(Math.min(p.height / props.data.length, p.width / props.data[0].length));
    for (let y = 0; y < props.data.length; y++) {
      let row = props.data[y];
      for (let x = 0; x < row.length; x++) {
        if (row[x]) {
          p.square(x * s, y * s, s);
        }
      }
    }
	};

  const mouseClicked = (p) => {
    let dataCopy = props.data.map(r => [...r]);
    let s = Math.floor(Math.min(p.height / props.data.length, p.width / props.data[0].length));
    let dataX = Math.floor(p.mouseX / s);
    let dataY = Math.floor(p.mouseY / s);
    if (props.data[dataY] !== undefined && props.data[dataY][dataX] !== undefined) {
    dataCopy[dataY][dataX] = !props.data[dataY][dataX];
    props.setData(dataCopy);
    }
  };

	return <div className="qr-code-display">
    <Sketch setup={setup} draw={draw} mouseClicked={mouseClicked} />
  </div>;
}

function QRCodeOutput(props) {
  let decoder = new Decoder();
  let result = decoder.decodeMatrix(props.data);
  let decodedText = "";
  if (result) {
    for (let c of result.chunks) {
      if (c.mode == Mode.Byte) {
        decodedText += c.data;
      } else {
        console.error(`Unsupported chunk mode: ${c.mode}`);
        console.log(c);
      }
    }
  } else {
    decodedText = "*** ERROR ***";
  }
  
  return <div className="qr-code-output">
    <input type="text" value={decodedText} readOnly={true} />
  </div>
}

function QRCodeEditor() {
  const [text, setText] = React.useState("example");
  const [errorCorrection, setErrorCorrection] = React.useState(ErrorCorrectionLevel.H)
  const [data, setData] = React.useState(qrEncode("example"));

  return <div>
    <QRCodeInputs text={text} setText={setText} errorCorrection={errorCorrection} setErrorCorrection={setErrorCorrection} setData={setData} />
    <QRCodeDisplay data={data} setData={setData} />
    <QRCodeOutput data={data} />
  </div>
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <QRCodeEditor />
  </React.StrictMode>
);