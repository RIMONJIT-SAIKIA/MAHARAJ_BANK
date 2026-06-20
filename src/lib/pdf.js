import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { money, dateTime } from "./format";
const pdfMoney = (amount) => money(amount).replace(/₹/g, 'Rs. ');
export function downloadStatement({ user, account, transactions, range }) {
  const doc = new jsPDF();
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(184, 134, 11); 
  doc.text("MahaRaaj Bank", 14, 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("Premium Banking Statement", 14, 28);
  
  // Divider Line
  doc.setDrawColor(184, 134, 11);
  doc.setLineWidth(0.5);
  doc.line(14, 32, 196, 32);

  // Customer Details (Left)
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
  doc.setFont("helvetica", "bold");
  doc.text("Account Holder:", 14, 42);
  doc.setFont("helvetica", "normal");
  doc.text(user.name, 14, 48);
  doc.text(user.email, 14, 54);

  // Account Details (Right)
  doc.setFont("helvetica", "bold");
  doc.text("Account Details:", 120, 42);
  doc.setFont("helvetica", "normal");
  doc.text(`Account No: ${account.accountNumber}`, 120, 48);
  doc.text(`Type: ${account.accountType.toUpperCase()}`, 120, 54);
  
  // Balance & Period
  doc.setFont("helvetica", "bold");
  doc.text(`Current Balance: ${pdfMoney(account.balance)}`, 14, 66);
  
  doc.setFont("helvetica", "normal");
  if (range?.from || range?.to) {
    doc.text(`Period: ${range.from || "Start"} to ${range.to || "Today"}`, 120, 66);
  } else {
    doc.text(`Generated: ${dateTime(new Date().toISOString())}`, 120, 66);
  }

  // Transactions Table
  autoTable(doc, {
    startY: 74,
    head: [["Date", "Type", "Amount", "Balance After", "Ref"]],
    body: transactions.map((t) => [
      dateTime(t.createdAt),
      t.type.toUpperCase(),
      pdfMoney(t.amount),
      pdfMoney(t.balanceAfter),
      t.counterpartyAccount || "—",
    ]),
    theme: "striped",
    styles: { 
      font: "helvetica",
      fontSize: 9,
      cellPadding: 4,
    },
    headStyles: { 
      fillColor: [15, 15, 15], // Near Black
      textColor: [240, 200, 80], // Soft Gold
      fontStyle: "bold" 
    },
    alternateRowStyles: {
      fillColor: [248, 248, 248]
    },
    columnStyles: {
      2: { halign: "right" },
      3: { halign: "right" }
    }
  });

  // Footer Summary
  const totals = transactions.reduce(
    (acc, t) => {
      if (t.type === "deposit") acc.deposits += t.amount;
      else acc.withdrawals += t.amount;
      return acc;
    },
    { deposits: 0, withdrawals: 0 }
  );

  const y = doc.lastAutoTable.finalY + 12;
  
  // Summary Box
  doc.setFillColor(250, 250, 250);
  doc.setDrawColor(220, 220, 220);
  doc.rect(14, y - 6, 80, 22, 'FD');

  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text("Total Deposits:", 18, y);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 130, 70); // Green
  doc.text(`+ ${pdfMoney(totals.deposits)}`, 90, y, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  doc.text("Total Withdrawals:", 18, y + 8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(200, 50, 50); // Red
  doc.text(`- ${pdfMoney(totals.withdrawals)}`, 90, y + 8, { align: "right" });

  // Page Footer
  const pageCount = doc.internal.getNumberOfPages();
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  for(let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(
      `MahaRaaj Bank - Page ${i} of ${pageCount}`, 
      doc.internal.pageSize.getWidth() / 2, 
      doc.internal.pageSize.getHeight() - 10, 
      { align: "center" }
    );
  }

  doc.save(`MahaRaaj_Statement_${account.accountNumber}.pdf`);
}
