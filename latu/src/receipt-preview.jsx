import { useEffect, useRef } from "react";
import { receiptImageData } from "./receipt.js";
import { RECEIPT_RENDER_ROWS } from "../../src/receipt-format.js";

export default function ReceiptPreview({ file, onClose }) {
  const canvasRefs = useRef([]);
  const receipt = file.receipt;
  useEffect(() => {
    if (!receipt) return;
    for (let i = 0; i < canvasRefs.current.length; i++) {
      const canvas = canvasRefs.current[i];
      if (!canvas) continue;
      const row = i * RECEIPT_RENDER_ROWS, rows = Math.min(RECEIPT_RENDER_ROWS, receipt.height - row);
      if (rows < 1) continue;
      canvas.width = receipt.width;
      canvas.height = rows;
      const context = canvas.getContext("2d");
      context.putImageData(new ImageData(receiptImageData(receipt, row, rows), receipt.width, rows), 0, 0);
    }
  }, [receipt]);
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <div className="dialog receipt-dialog" role="dialog" aria-modal="true" aria-label="Receipt preview">
      <div className="receipt-head"><div><h2>Receipt preview</h2><p>{file.name}</p></div><button onClick={onClose} aria-label="Close receipt preview">×</button></div>
      {file.error ? <div className="receipt-error" role="alert">{file.error}</div> : <>
        <div className="receipt-meta">{receipt.format} · {receipt.width} × {receipt.height} dots · about {Math.round(receipt.height / 180 * 25.4)} mm long · {receipt.cut ? "cut" : "no cut"}</div>
        <div className="receipt-scroll"><div className="receipt-paper" role="img" aria-label="Black and white receipt image">
          {Array.from({ length: Math.ceil(receipt.height / RECEIPT_RENDER_ROWS) }, (_, i) => <canvas key={i} ref={element => { canvasRefs.current[i] = element; }} aria-hidden="true" style={{ display: "block" }} />)}
        </div></div>
        <p className="receipt-note">Preview only. Receipt pixels cannot be edited as LATU G-code strokes.</p>
      </>}
      <div className="dialog-actions"><button className="primary" onClick={onClose}>Close</button></div>
    </div>
  </div>;
}
