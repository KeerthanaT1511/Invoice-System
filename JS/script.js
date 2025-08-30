let invoices = JSON.parse(localStorage.getItem("invoices")) || [];

  function showPage(page) {
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("create").style.display = "none";
    document.getElementById("invoices").style.display = "none";
    document.getElementById(page).style.display = "block";
    if (page === "invoices") loadInvoices();
    if (page === "dashboard") updateDashboard();
  }

  function addProduct() {
    const row = `
      <tr>
        <td><input type="text" placeholder="Product"></td>
        <td><input type="number" value="1" min="1" oninput="updateTotals()"></td>
        <td><input type="number" value="0" min="0" oninput="updateTotals()"></td>
        <td><input type="number" value="18" min="0" oninput="updateTotals()"></td>
        <td class="gst">0</td>
        <td class="total">0</td>
      </tr>`;
    document.querySelector("#productTable tbody").insertAdjacentHTML("beforeend", row);
  }

  function updateTotals() {
    let subtotal = 0, gstTotal = 0;
    document.querySelectorAll("#productTable tbody tr").forEach(row => {
      const qty = row.children[1].children[0].value;
      const price = row.children[2].children[0].value;
      const gst = row.children[3].children[0].value;
      const total = qty * price;
      const gstAmt = (total * gst) / 100;
      row.querySelector(".gst").innerText = gstAmt.toFixed(2);
      row.querySelector(".total").innerText = (total + gstAmt).toFixed(2);
      subtotal += parseFloat(total);
      gstTotal += gstAmt;
    });
    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("gstTotal").innerText = gstTotal.toFixed(2);
    document.getElementById("grandTotal").innerText = (subtotal + gstTotal).toFixed(2);
  }

  function generateInvoice() {
    const customerName = document.getElementById("customerName").value;
    const customerPhone = document.getElementById("customerPhone").value;
    const customerEmail = document.getElementById("customerEmail").value;
    const customerAddress = document.getElementById("customerAddress").value;
    const invoiceDate = document.getElementById("invoiceDate").value;
    const dueDate = document.getElementById("dueDate").value;
    const notes = document.getElementById("notes").value;

    const subtotal = document.getElementById("subtotal").innerText;
    const gstTotal = document.getElementById("gstTotal").innerText;
    const grandTotal = document.getElementById("grandTotal").innerText;

    const invoice = {
      id: invoices.length + 1,
      customer: customerName,
      phone: customerPhone,
      email: customerEmail,
      address: customerAddress,
      subtotal,
      gstTotal,
      grandTotal,
      date: invoiceDate,
      due: dueDate,
      notes,
      products: []
    };

    document.querySelectorAll("#productTable tbody tr").forEach(row => {
      invoice.products.push({
        name: row.children[0].children[0].value,
        qty: row.children[1].children[0].value,
        price: row.children[2].children[0].value,
        gst: row.children[3].children[0].value,
        gstAmt: row.querySelector(".gst").innerText,
        total: row.querySelector(".total").innerText
      });
    });

    invoices.push(invoice);
    localStorage.setItem("invoices", JSON.stringify(invoices));

    downloadPDF(invoice);

    alert("Invoice Generated & Downloaded!");
    showPage("invoices");
  }

  function downloadPDF(invoice) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Invoice", 90, 15);

    doc.setFontSize(12);
    doc.text(`Customer Name: ${invoice.customer}`, 20, 30);
    doc.text(`Phone: ${invoice.phone}`, 20, 38);
    doc.text(`Email: ${invoice.email}`, 20, 46);
    doc.text(`Address: ${invoice.address}`, 20, 54);
    doc.text(`Invoice Date: ${invoice.date}`, 20, 66);
    doc.text(`Due Date: ${invoice.due}`, 20, 74);

    const products = invoice.products.map(p => [
      p.name, p.qty, `Rs ${p.price}`, `${p.gst}%`, `Rs ${p.gstAmt}`, `Rs ${p.total}`
    ]);

    doc.autoTable({
      startY: 90,
      head: [['Product', 'Qty', 'Price', 'GST %', 'GST Amt', 'Total']],
      body: products
    });

    let finalY = doc.lastAutoTable.finalY + 10;
    doc.text(`Subtotal: Rs ${invoice.subtotal}`, 140, finalY);
    doc.text(`GST: Rs ${invoice.gstTotal}`, 140, finalY + 8);
    doc.text(`Grand Total: Rs ${invoice.grandTotal}`, 140, finalY + 16);

    if (invoice.notes) {
      doc.text(`Notes: ${invoice.notes}`, 20, finalY + 30);
    }

    doc.setFontSize(10);
    doc.text("Thank you for shopping with Vetri Electronics!", 20, finalY + 50);

    doc.save(`Invoice_${invoice.customer}.pdf`);
  }

  function deleteInvoice(id) {
    invoices = invoices.filter(inv => inv.id !== id);
    localStorage.setItem("invoices", JSON.stringify(invoices));
    loadInvoices();
    updateDashboard();
  }

  function loadInvoices() {
    let rows = "";
    invoices.forEach(inv => {
      rows += `<tr>
        <td>${inv.id}</td>
        <td>${inv.customer}</td>
        <td>₹${inv.grandTotal}</td>
        <td>${inv.date}</td>
        <td>
          <button class="btn" onclick="downloadPDF(${JSON.stringify(inv)})">Download</button>
          <button class="btn btn-danger" onclick="deleteInvoice(${inv.id})">Delete</button>
        </td>
      </tr>`;
    });
    document.getElementById("invoiceList").innerHTML = rows || "<tr><td colspan='5'>No Invoices Found</td></tr>";
  }

  function updateDashboard() {
    document.getElementById("totalInvoices").innerText = invoices.length;
    let totalAmt = invoices.reduce((sum, i) => sum + parseFloat(i.grandTotal), 0);
    document.getElementById("totalAmount").innerText = "₹" + totalAmt.toFixed(2);
  }

  updateDashboard();
