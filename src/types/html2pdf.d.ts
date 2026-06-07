declare module 'html2pdf.js' {
  interface Html2PdfOptions {
    margin?:      number | number[];
    filename?:    string;
    image?:       { type?: string; quality?: number };
    html2canvas?: Record<string, unknown>;
    jsPDF?:       { unit?: string; format?: string; orientation?: string; compress?: boolean };
    pagebreak?:   { mode?: string | string[] };
  }

  interface Html2PdfInstance {
    set(opts: Html2PdfOptions): Html2PdfInstance;
    from(element: HTMLElement | string): Html2PdfInstance;
    save(): Promise<void>;
    output(type?: string): Promise<unknown>;
    toPdf(): Html2PdfInstance;
    toCanvas(): Html2PdfInstance;
    toImg(): Html2PdfInstance;
  }

  function html2pdf(): Html2PdfInstance;
  export = html2pdf;
}
