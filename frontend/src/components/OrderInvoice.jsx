import React, { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { assets } from '../assets/frontend_assets/assets';

const SELLER_INFO = {
  name: 'Vellora Retail Pvt. Ltd.',
  addressLine1: 'Unit 4B, Logistics Park, Chakan MIDC',
  addressLine2: 'Pune, Maharashtra - 410501, India',
  state: 'Maharashtra',
  stateCode: '27',
  pan: 'AABCV1234F',
  gstin: '27AABCV1234F1Z5',
  email: 'support@vellora.store',
  phone: '+91 1234567890',
};

const formatInvoiceDate = (dateValue) => {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
};

const formatMoney = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// Standard Indian apparel GST slab (tax-inclusive calculation so totals match order.amount)
const getGstRate = (unitPrice) => (Number(unitPrice) > 1000 ? 12 : 5);

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

const twoDigitsToWords = (n) => {
  if (n < 20) return ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${TENS[tens]}${ones ? ' ' + ONES[ones] : ''}`;
};

const threeDigitsToWords = (n) => {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  let result = '';
  if (hundreds) result += `${ONES[hundreds]} Hundred`;
  if (rest) result += `${result ? ' ' : ''}${twoDigitsToWords(rest)}`;
  return result;
};

const numberToIndianWords = (amount) => {
  const rounded = Math.round((Number(amount) || 0) * 100) / 100;
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);

  if (rupees === 0 && paise === 0) return 'Zero Rupees Only';

  let remaining = rupees;
  const parts = [];

  const crore = Math.floor(remaining / 10000000);
  if (crore) {
    parts.push(`${threeDigitsToWords(crore)} Crore`);
    remaining %= 10000000;
  }
  const lakh = Math.floor(remaining / 100000);
  if (lakh) {
    parts.push(`${twoDigitsToWords(lakh)} Lakh`);
    remaining %= 100000;
  }
  const thousand = Math.floor(remaining / 1000);
  if (thousand) {
    parts.push(`${twoDigitsToWords(thousand)} Thousand`);
    remaining %= 1000;
  }
  if (remaining) {
    parts.push(threeDigitsToWords(remaining));
  }

  let words = parts.length ? `${parts.join(' ')} Rupees` : '';
  if (paise > 0) {
    words += `${words ? ' and ' : ''}${twoDigitsToWords(paise)} Paise`;
  }
  return `${words} Only`;
};

// Deterministic barcode bars generated from invoice number (no external deps)
const InvoiceBarcode = ({ value }) => {
  const bars = useMemo(() => {
    const str = String(value || 'VLL-ORDER');
    const result = [];
    for (let i = 0; i < str.length; i += 1) {
      const code = str.charCodeAt(i);
      result.push({ w: (code % 3) + 1, gap: ((code >> 2) % 2) + 1 });
      result.push({ w: ((code >> 1) % 2) + 1, gap: 1 });
    }
    return result;
  }, [value]);

  let x = 2;
  return (
    <svg
      viewBox="0 0 180 34"
      className="h-8 w-40 ml-auto"
      aria-label={`Barcode ${value}`}
    >
      <rect x="0" y="0" width="180" height="34" fill="#ffffff" />
      {bars.map((bar, idx) => {
        const currentX = x;
        x += bar.w + bar.gap;
        if (currentX > 174) return null;
        return (
          <rect
            key={idx}
            x={currentX}
            y="2"
            width={bar.w}
            height={idx % 7 === 0 ? 28 : 24}
            fill="#111827"
          />
        );
      })}
    </svg>
  );
};

const OrderInvoice = ({ order, currency = '₹', statusLabel, onClose }) => {
  const orderDate = order?.date ? new Date(order.date) : new Date();
  const invoiceYear = Number.isNaN(orderDate.getTime())
    ? new Date().getFullYear()
    : orderDate.getFullYear();
  const shortOrderId = (order?._id || 'ORDER').slice(-8).toUpperCase();
  const invoiceNumber = `VLL-${invoiceYear}-${shortOrderId}`;
  const fullOrderId = (order?._id || shortOrderId).toUpperCase();

  const customerState = String(order?.address?.state || '').trim();
  const isIntraState =
    customerState.toLowerCase() === SELLER_INFO.state.toLowerCase();

  const calculation = useMemo(() => {
    const rawItems = order?.items || [];
    const lines = rawItems.map((item, idx) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitGross = Number(item.price) || 0;
      const lineGross = unitGross * qty;
      const gstRate = getGstRate(unitGross);
      const netAmount = lineGross / (1 + gstRate / 100);
      const taxAmount = lineGross - netAmount;
      return {
        key: `${idx}-${item._id || item.name}`,
        slNo: idx + 1,
        description: item.name || 'Product',
        size: item.size || '—',
        hsn: unitGross > 1000 ? '6205' : '6109',
        unitGross,
        unitNet: netAmount / qty,
        qty,
        netAmount,
        gstRate,
        taxAmount,
        lineGross,
      };
    });

    const itemsGrossTotal = lines.reduce((sum, l) => sum + l.lineGross, 0);
    const grandTotal = Number(order?.amount) || itemsGrossTotal;
    const shippingGross = Math.max(0, grandTotal - itemsGrossTotal);

    let shippingLine = null;
    if (shippingGross > 0) {
      const shipGstRate = 18;
      const shipNet = shippingGross / (1 + shipGstRate / 100);
      const shipTax = shippingGross - shipNet;
      shippingLine = {
        slNo: lines.length + 1,
        description: 'Shipping & Handling Charges',
        hsn: '9968',
        unitNet: shipNet,
        qty: 1,
        netAmount: shipNet,
        gstRate: shipGstRate,
        taxAmount: shipTax,
        lineGross: shippingGross,
      };
    }

    const allLines = shippingLine ? [...lines, shippingLine] : lines;
    const totalNet = allLines.reduce((sum, l) => sum + l.netAmount, 0);
    const totalTax = allLines.reduce((sum, l) => sum + l.taxAmount, 0);

    return {
      itemLines: lines,
      shippingLine,
      totalNet,
      totalTax,
      grandTotal,
    };
  }, [order]);

  useEffect(() => {
    document.body.classList.add('has-invoice-open');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.classList.remove('has-invoice-open');
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handlePrint = () => {
    const previousTitle = document.title;
    document.title = `Invoice_${invoiceNumber}`;
    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);
    window.print();
    setTimeout(restoreTitle, 1000);
  };

  if (!order) return null;

  const customerName =
    `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.trim() ||
    'Customer';
  const paymentMethodLabel =
    String(order.paymentMethod || '').toUpperCase() === 'STRIPE'
      ? 'Online Payment (Stripe)'
      : 'Cash on Delivery (COD)';

  return createPortal(
    <div
      id="invoice-print-portal"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="invoice-modal-shell bg-white rounded-xl max-w-4xl w-full shadow-2xl border border-gray-300 overflow-hidden max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Screen Action Bar (hidden when printed) */}
        <div className="px-5 py-3 bg-gray-900 text-white flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold tracking-wide">
              Tax Invoice Preview
            </h3>
            <p className="text-[11px] text-gray-300 font-mono truncate">
              {invoiceNumber} · Order #{shortOrderId}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-white text-gray-900 text-xs font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="w-8 h-8 rounded-md flex items-center justify-center text-gray-300 hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div className="invoice-scroll-area p-4 sm:p-7 overflow-y-auto bg-white text-gray-900">
          <div className="border border-gray-800 bg-white text-[11px] leading-snug">
            {/* Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-4 border-b border-gray-800">
              <div>
                <img
                  src={assets.logo}
                  alt="Vellora"
                  className="h-8 object-contain mb-1.5"
                />
                <p className="text-[11px] font-bold text-gray-900">
                  {SELLER_INFO.name}
                </p>
                <p className="text-[10px] text-gray-600">
                  {SELLER_INFO.email} · {SELLER_INFO.phone}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-sm sm:text-base font-bold uppercase tracking-wide text-gray-900">
                  Tax Invoice / Bill of Supply / Cash Memo
                </p>
                <p className="text-[10px] font-medium text-gray-600 mb-2">
                  (Original for Recipient)
                </p>
                <InvoiceBarcode value={invoiceNumber} />
              </div>
            </div>

            {/* Seller & Billing Address Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-gray-800">
              <div className="p-3.5 sm:border-r border-b sm:border-b-0 border-gray-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-900 mb-1">
                  Sold By :
                </p>
                <p className="font-bold text-gray-900">{SELLER_INFO.name}</p>
                <p className="text-gray-700">{SELLER_INFO.addressLine1}</p>
                <p className="text-gray-700">{SELLER_INFO.addressLine2}</p>
                <div className="mt-2.5 space-y-0.5 text-[10.5px]">
                  <p>
                    <span className="font-semibold">PAN No:</span> {SELLER_INFO.pan}
                  </p>
                  <p>
                    <span className="font-semibold">GST Registration No:</span>{' '}
                    {SELLER_INFO.gstin}
                  </p>
                </div>
              </div>

              <div className="p-3.5 sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-900 mb-1">
                  Billing Address :
                </p>
                <p className="font-bold text-gray-900">{customerName}</p>
                <p className="text-gray-700">{order.address?.street || '—'}</p>
                <p className="text-gray-700">
                  {[order.address?.city, order.address?.state]
                    .filter(Boolean)
                    .join(', ')}
                  {order.address?.zipcode ? ` - ${order.address.zipcode}` : ''}
                </p>
                <p className="text-gray-700">{order.address?.country || 'India'}</p>
                {order.address?.phone && (
                  <p className="mt-1.5 text-[10.5px]">
                    <span className="font-semibold">Phone:</span> {order.address.phone}
                  </p>
                )}
                {order.address?.email && (
                  <p className="text-[10.5px] text-gray-700">{order.address.email}</p>
                )}
              </div>
            </div>

            {/* Order Meta & Shipping Address Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-gray-800">
              <div className="p-3.5 sm:border-r border-b sm:border-b-0 border-gray-800 space-y-1 text-[10.5px]">
                <p>
                  <span className="font-bold">Order Number:</span>{' '}
                  <span className="font-mono">{fullOrderId}</span>
                </p>
                <p>
                  <span className="font-bold">Order Date:</span>{' '}
                  {formatInvoiceDate(order.date)}
                </p>
                <p>
                  <span className="font-bold">Invoice Number:</span>{' '}
                  <span className="font-mono">{invoiceNumber}</span>
                </p>
                <p>
                  <span className="font-bold">Invoice Date:</span>{' '}
                  {formatInvoiceDate(order.date)}
                </p>
                <p>
                  <span className="font-bold">Order Status:</span>{' '}
                  {statusLabel || order.status || 'Order Placed'}
                </p>
              </div>

              <div className="p-3.5 sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-900 mb-1">
                  Shipping Address :
                </p>
                <p className="font-bold text-gray-900">{customerName}</p>
                <p className="text-gray-700">{order.address?.street || '—'}</p>
                <p className="text-gray-700">
                  {[order.address?.city, order.address?.state]
                    .filter(Boolean)
                    .join(', ')}
                  {order.address?.zipcode ? ` - ${order.address.zipcode}` : ''}
                </p>
                <p className="text-gray-700">{order.address?.country || 'India'}</p>
                <p className="mt-1.5 text-[10.5px]">
                  <span className="font-semibold">Place of Supply:</span>{' '}
                  {(customerState || SELLER_INFO.state).toUpperCase()}
                </p>
                <p className="text-[10.5px]">
                  <span className="font-semibold">Place of Delivery:</span>{' '}
                  {(customerState || SELLER_INFO.state).toUpperCase()}
                </p>
              </div>
            </div>

            {/* Itemized Tax Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[10.5px]">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-800 text-gray-900">
                    <th className="p-2 border-r border-gray-400 text-center w-9">Sl. No</th>
                    <th className="p-2 border-r border-gray-400 text-left">Description</th>
                    <th className="p-2 border-r border-gray-400 text-right whitespace-nowrap">Unit Price</th>
                    <th className="p-2 border-r border-gray-400 text-center w-10">Qty</th>
                    <th className="p-2 border-r border-gray-400 text-right whitespace-nowrap">Net Amount</th>
                    <th className="p-2 border-r border-gray-400 text-center whitespace-nowrap">Tax Rate</th>
                    <th className="p-2 border-r border-gray-400 text-center whitespace-nowrap">Tax Type</th>
                    <th className="p-2 border-r border-gray-400 text-right whitespace-nowrap">Tax Amount</th>
                    <th className="p-2 text-right whitespace-nowrap">Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {calculation.itemLines.map((line) => (
                    <tr key={line.key} className="border-b border-gray-300 align-top">
                      <td className="p-2 border-r border-gray-300 text-center">
                        {line.slNo}
                      </td>
                      <td className="p-2 border-r border-gray-300">
                        <p className="font-semibold text-gray-900">{line.description}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          Size: {line.size} | HSN: {line.hsn}
                        </p>
                      </td>
                      <td className="p-2 border-r border-gray-300 text-right tabular-nums whitespace-nowrap">
                        {currency}{formatMoney(line.unitNet)}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-center tabular-nums">
                        {line.qty}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-right tabular-nums whitespace-nowrap">
                        {currency}{formatMoney(line.netAmount)}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-center whitespace-nowrap">
                        {isIntraState
                          ? `${line.gstRate / 2}% + ${line.gstRate / 2}%`
                          : `${line.gstRate}%`}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-center whitespace-nowrap">
                        {isIntraState ? 'CGST/SGST' : 'IGST'}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-right tabular-nums whitespace-nowrap">
                        {isIntraState ? (
                          <>
                            <div>{currency}{formatMoney(line.taxAmount / 2)}</div>
                            <div>{currency}{formatMoney(line.taxAmount / 2)}</div>
                          </>
                        ) : (
                          `${currency}${formatMoney(line.taxAmount)}`
                        )}
                      </td>
                      <td className="p-2 text-right font-semibold tabular-nums whitespace-nowrap">
                        {currency}{formatMoney(line.lineGross)}
                      </td>
                    </tr>
                  ))}

                  {calculation.shippingLine && (
                    <tr className="border-b border-gray-300 align-top">
                      <td className="p-2 border-r border-gray-300 text-center">
                        {calculation.shippingLine.slNo}
                      </td>
                      <td className="p-2 border-r border-gray-300">
                        <p className="font-medium text-gray-900">
                          {calculation.shippingLine.description}
                        </p>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          SAC: {calculation.shippingLine.hsn}
                        </p>
                      </td>
                      <td className="p-2 border-r border-gray-300 text-right tabular-nums whitespace-nowrap">
                        {currency}{formatMoney(calculation.shippingLine.unitNet)}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-center">1</td>
                      <td className="p-2 border-r border-gray-300 text-right tabular-nums whitespace-nowrap">
                        {currency}{formatMoney(calculation.shippingLine.netAmount)}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-center whitespace-nowrap">
                        {isIntraState ? '9% + 9%' : '18%'}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-center whitespace-nowrap">
                        {isIntraState ? 'CGST/SGST' : 'IGST'}
                      </td>
                      <td className="p-2 border-r border-gray-300 text-right tabular-nums whitespace-nowrap">
                        {isIntraState ? (
                          <>
                            <div>{currency}{formatMoney(calculation.shippingLine.taxAmount / 2)}</div>
                            <div>{currency}{formatMoney(calculation.shippingLine.taxAmount / 2)}</div>
                          </>
                        ) : (
                          `${currency}${formatMoney(calculation.shippingLine.taxAmount)}`
                        )}
                      </td>
                      <td className="p-2 text-right font-semibold tabular-nums whitespace-nowrap">
                        {currency}{formatMoney(calculation.shippingLine.lineGross)}
                      </td>
                    </tr>
                  )}

                  {/* Total Row */}
                  <tr className="bg-gray-100 border-b border-gray-800 font-bold text-gray-900">
                    <td colSpan={4} className="p-2 border-r border-gray-400">
                      TOTAL:
                    </td>
                    <td className="p-2 border-r border-gray-400 text-right tabular-nums whitespace-nowrap">
                      {currency}{formatMoney(calculation.totalNet)}
                    </td>
                    <td colSpan={2} className="p-2 border-r border-gray-400 text-center text-[10px]">
                      (Inclusive of GST)
                    </td>
                    <td className="p-2 border-r border-gray-400 text-right tabular-nums whitespace-nowrap">
                      {currency}{formatMoney(calculation.totalTax)}
                    </td>
                    <td className="p-2 text-right text-xs tabular-nums whitespace-nowrap">
                      {currency}{formatMoney(calculation.grandTotal)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Amount in Words */}
            <div className="p-3 border-b border-gray-800">
              <p className="font-bold text-gray-900">Amount in Words:</p>
              <p className="text-gray-800 mt-0.5 font-medium">
                {numberToIndianWords(calculation.grandTotal)}
              </p>
            </div>

            {/* Reverse Charge & Authorized Signatory */}
            <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-gray-800">
              <div className="p-3.5 sm:border-r border-b sm:border-b-0 border-gray-800 text-[10px] text-gray-700 space-y-1">
                <p className="font-semibold text-gray-900">
                  Whether tax is payable under reverse charge - No
                </p>
                <p>
                  Declaration: We declare that this invoice shows the actual price of
                  the goods described and that all particulars are true and correct.
                </p>
                <p className="text-gray-500 pt-1">
                  This is a computer-generated invoice and does not require a physical
                  signature.
                </p>
              </div>
              <div className="p-3.5 sm:text-right flex flex-col justify-between">
                <p className="font-bold text-gray-900">
                  For {SELLER_INFO.name}:
                </p>
                <div className="my-2 sm:ml-auto">
                  <svg
                    viewBox="0 0 180 42"
                    className="h-9 w-36 sm:ml-auto text-gray-800"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10 30 C 20 8, 28 8, 30 28 C 33 18, 42 12, 48 26 C 54 14, 62 16, 68 27 C 76 12, 82 26, 94 20 C 106 15, 114 28, 128 21 C 140 16, 154 22, 170 18" />
                    <path d="M14 34 L 166 32" strokeWidth="1" opacity="0.5" />
                  </svg>
                </div>
                <p className="font-semibold text-gray-900">Authorized Signatory</p>
              </div>
            </div>

            {/* Payment Transaction Footer Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-300 bg-gray-50 text-[10.5px]">
              <div className="p-2.5">
                <p className="text-gray-500 font-medium">Payment Transaction ID</p>
                <p className="font-mono font-semibold text-gray-900 truncate">
                  {order.payment
                    ? `TXN-${shortOrderId}`
                    : 'PAY-ON-DELIVERY'}
                </p>
              </div>
              <div className="p-2.5">
                <p className="text-gray-500 font-medium">Date & Time</p>
                <p className="font-semibold text-gray-900">
                  {formatInvoiceDate(order.date)}
                </p>
              </div>
              <div className="p-2.5">
                <p className="text-gray-500 font-medium">Invoice Value</p>
                <p className="font-bold text-gray-900 tabular-nums">
                  {currency}{formatMoney(calculation.grandTotal)}
                </p>
              </div>
              <div className="p-2.5">
                <p className="text-gray-500 font-medium">Mode of Payment</p>
                <p className="font-semibold text-gray-900">
                  {paymentMethodLabel}
                </p>
                <p
                  className={`text-[9.5px] font-bold uppercase ${
                    order.payment ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {order.payment ? 'PAID' : 'PAYMENT DUE ON DELIVERY'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-gray-500 mt-2.5 px-0.5">
            <span>Thank you for shopping with Vellora!</span>
            <span>Invoice #{invoiceNumber} · Page 1 of 1</span>
          </div>
        </div>

        {/* Bottom Screen Footer (hidden when printed) */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between gap-3 no-print">
          <p className="text-xs text-gray-500 hidden sm:block">
            Prints only order <span className="font-mono font-semibold text-gray-800">#{shortOrderId}</span> on a single A4 sheet.
          </p>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Print Invoice
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default OrderInvoice;
