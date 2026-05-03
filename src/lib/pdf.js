import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { money, dateTime } from "./format";

export function downloadStatement({ user, account, transactions, range }) {
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("NovaBank — Account Statement", 14, 18);

  doc.setFontSize(10);
  doc.text(`Customer: ${user.name}`, 14, 28);
  doc.text(`Email: ${user.email}`, 14, 34);
  doc.text(`Account: ${account.accountNumber} (${account.accountType})`, 14, 40);
  doc.text(`Current balance: ${money(account.balance)}`, 14, 46);
  if (range?.from || range?.to) {
    doc.text(
      `Period: ${range.from || "—"} to ${range.to || "—"}`,
      14,
      52
    );
  }
  doc.text(`Generated: ${dateTime(new Date().toISOString())}`, 14, 58);

  autoTable(doc, {
    startY: 66,
    head: [["Date", "Type", "Amount", "Balance after", "Reference"]],
    body: transactions.map((t) => [
      dateTime(t.createdAt),
      t.type,
      money(t.amount),
      money(t.balanceAfter),
      t.counterpartyAccount || "—",
    ]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [30, 50, 100] },
  });

  const totals = transactions.reduce(
    (acc, t) => {
      if (t.type === "deposit") acc.deposits += t.amount;
      else acc.withdrawals += t.amount;
      return acc;
    },
    { deposits: 0, withdrawals: 0 }
  );

  const y = doc.lastAutoTable.finalY + 10;
  doc.text(`Total deposits: ${money(totals.deposits)}`, 14, y);
  doc.text(`Total withdrawals: ${money(totals.withdrawals)}`, 14, y + 6);

  doc.save(`statement-${account.accountNumber}.pdf`);
}
