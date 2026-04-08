document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const loginForm = document.getElementById('login-form');
    const invoiceForm = document.getElementById('invoice-form');
    const loginSection = document.getElementById('login-section');
    const generatorSection = document.getElementById('generator-section');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    const resetBtn = document.getElementById('reset-btn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Hardcoded Credentials
    const VALID_EMAIL = "admin@gmail.com";
    const VALID_PASSWORD = "password123";

    // --- Authentication ---
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            if (email === VALID_EMAIL && password === VALID_PASSWORD) {
                loginSection.classList.add('hidden');
                generatorSection.classList.remove('hidden');
                showToast("Login successful!", "success");
            } else {
                loginError.classList.remove('hidden');
                setTimeout(() => loginError.classList.add('hidden'), 3000);
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            generatorSection.classList.add('hidden');
            loginSection.classList.remove('hidden');
            loginForm.reset();
            showToast("Logged out", "info");
        });
    }

    // --- Invoice Generation ---
    if (invoiceForm) {
        invoiceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log("Form submitted");
            
            try {
                const invoiceInfo = {
                    client: document.getElementById('client_name').value,
                    brand: document.getElementById('brand_name').value,
                    requirement: document.getElementById('project_requirement').value,
                    next_total: document.getElementById('next_total').value || "0.00",
                    paid: document.getElementById('paid_payment').value || "0.00",
                    due: document.getElementById('total_due').value || "0.00",
                    gst: document.getElementById('gst_included').value,
                    date: document.getElementById('invoice_date').value,
                    note: document.getElementById('note').value,
                    costs: {
                        Web: document.getElementById('cost_web').value,
                        Android: document.getElementById('cost_android').value,
                        iOS: document.getElementById('cost_ios').value,
                        "iOS Store": document.getElementById('cost_ios_fee').value,
                        "Play Store": document.getElementById('cost_play_fee').value,
                        Cloud: document.getElementById('cost_cloud').value,
                        Domain: document.getElementById('cost_domain').value
                    }
                };

                generatePDF(invoiceInfo);
            } catch (err) {
                console.error("Data collection error:", err);
                showToast("Error collecting form data: " + err.message, "error");
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            invoiceForm.reset();
            showToast("Form reset", "reset");
        });
    }

    async function loadImage(url) {
        return new Promise((resolve) => {
            const img = new Image();
            
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth || img.width;
                    canvas.height = img.naturalHeight || img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                } catch (e) {
                    console.warn('Canvas taint fallback, using image directly:', e);
                    resolve(img);
                }
            };

            img.onerror = () => {
                console.error("Failed to load image at:", url);
                resolve(null);
            };

            // Don't use crossOrigin for local file:// URLs as it can block loading
            if (window.location.protocol !== 'file:') {
                img.crossOrigin = 'anonymous';
            }
            
            // Add cache buster only for web servers, as file:// doesn't support query strings
            if (window.location.protocol !== 'file:') {
                const separator = url.includes('?') ? '&' : '?';
                img.src = `${url}${separator}t=${new Date().getTime()}`;
            } else {
                img.src = url;
            }
        });
    }

    async function generatePDF(info) {
        console.log("Starting PDF generation with:", info);

        if (!window.jspdf) {
            showToast("Error: PDF library not loaded. Please wait for the page to finish loading.", "error");
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        showToast("Generating Official Invoice...", "info");

        try {
            // --- HEADER ---
            let logoImg;
            if (typeof LOGO_BASE64 !== 'undefined') {
                logoImg = await loadImage(LOGO_BASE64);
            }
            if (logoImg) {
                // The new logo is placed here. Match size to screenshot
                doc.addImage(logoImg, 'PNG', 15, 5, 45, 25);
            } else {
                doc.setFont("helvetica", "bold");
                doc.setFontSize(28);
                doc.setTextColor(0, 0, 0);
                doc.text("CT", 15, 22);
                doc.setFontSize(10);
                doc.setTextColor(217, 102, 33); 
                doc.text("CODTECH", 15, 27);
            }

            
            doc.setTextColor(60, 60, 60);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.text("Plot No. 89, Chyathnaya Hills, Opp. Vinayaka Manda Pamu,", 15, 34);
            doc.text("Meerpet, Hyderabad - 500097", 15, 38);
            
            doc.text("Date:", 145, 20);
            doc.text(info.date || new Date().toISOString().split('T')[0], 155, 20);
            
            doc.text("CIN: UG2099TS2023PTC179813", 145, 30);
            doc.text("GSTIN: 36AALCC4967E12E", 145, 34);
            doc.text("PAN: AALCC4967E", 145, 38);
            
            doc.line(15, 42, 195, 42); // Sep line
            doc.text("Phone: 7036228278 | Email: info@codtechitsolutions.com | Website: www.codtechitsolutions.com", 15, 46);

            // --- INVOICE ORANGE BANNER ---
            doc.setFillColor(217, 102, 33);
            doc.rect(0, 50, 210, 16, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(24);
            doc.text("INVOICE", 105, 62, null, null, "center");

            // --- BILL TO BLOCK ---
            let btnY = 75;
            doc.setFillColor(80, 75, 70); // Dark grey
            doc.rect(15, btnY, 180, 8, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(11);
            doc.text("BILL TO:", 18, btnY + 5.5);
            
            // Box borders
            doc.setDrawColor(200, 200, 200);
            doc.rect(15, btnY + 8, 180, 44, 'S');
            doc.line(15, btnY + 19, 195, btnY + 19);
            doc.line(15, btnY + 30, 195, btnY + 30);
            doc.line(15, btnY + 41, 195, btnY + 41);
            doc.line(105, btnY + 8, 105, btnY + 52); // center divider

            // Left Col Labels
            doc.setTextColor(50, 50, 50);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.text("Client Name :", 18, btnY + 14.5);
            doc.text("Brand Name :", 18, btnY + 25.5);
            doc.text("Project Requirement :", 18, btnY + 36.5);

            // Right Col Labels
            doc.text("Project Total Payment :", 108, btnY + 14.5);
            doc.text("Paid Payment :", 108, btnY + 25.5);
            doc.text("Total Due :", 108, btnY + 36.5);
            doc.text("GST Included :", 108, btnY + 47.5);

            // Values
            doc.setFont("helvetica", "bold");
            // Left
            doc.text(info.client || "", 55, btnY + 14.5);
            doc.text(info.brand || "", 55, btnY + 25.5);
            doc.text(info.requirement || "", 55, btnY + 36.5);
            // Right
            doc.text(info.next_total ? `Rs. ${info.next_total}` : "", 155, btnY + 14.5);
            doc.text(info.paid ? `Rs. ${info.paid}` : "", 155, btnY + 25.5);
            doc.text(info.due ? `Rs. ${info.due}` : "", 155, btnY + 36.5);
            doc.text(info.gst || "", 155, btnY + 47.5);

            // --- PRICE BREAKDOWN ---
            let tblY = 130;
            doc.setFillColor(80, 75, 70); // Dark grey header
            doc.rect(15, tblY, 180, 8, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(11);
            doc.text("PRICE BREAKDOWN", 18, tblY + 5.5);

            // Orange sub-header
            doc.setFillColor(217, 102, 33);
            doc.rect(15, tblY + 8, 180, 8, 'F');
            doc.setFontSize(10);
            doc.text("DESCRIPTION", 60, tblY + 13.5, null, null, "center");
            doc.text("AMOUNT", 150, tblY + 13.5, null, null, "center");

            // Box for table rows
            doc.setDrawColor(200, 200, 200);
            let rowH = 9;
            doc.rect(15, tblY + 16, 180, 7 * rowH, 'S');
            doc.line(105, tblY + 8, 105, tblY + 16 + 7 * rowH);

            const costTitles = [
                "Website Design Cost", "Android App Development Cost", 
                "iOS App Development Cost", "iOS App Store Fees", 
                "Android Play Store Fees", "Cloud & Hosting Fees", "Domain Fees"
            ];
            const costValues = [
                info.costs.Web, info.costs.Android, info.costs.iOS, 
                info.costs["iOS Store"], info.costs["Play Store"], 
                info.costs.Cloud, info.costs.Domain
            ];

            let rowStart = tblY + 16;
            doc.setTextColor(50, 50, 50);
            for(let i=0; i<7; i++) {
                let cy = rowStart + i * rowH;
                if (i > 0) doc.line(15, cy, 195, cy); // inner row lines
                
                doc.setFont("helvetica", "normal");
                doc.text(costTitles[i], 18, cy + 6);
                
                doc.setFont("helvetica", "bold");
                let val = costValues[i];
                let amtStr = "Null";
                if (val && val.toString().trim() !== "") {
                    let amt = parseFloat(val);
                    if (!isNaN(amt)) amtStr = `Rs. ${amt.toFixed(2)}`;
                }
                doc.text(amtStr, 110, cy + 6);
            }

            // Note Section Layout
            let noteY = rowStart + 7 * rowH + 10;
            doc.setFillColor(0, 0, 0);
            doc.setTextColor(50, 50, 50);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text("NOTE:", 15, noteY);
            
            // Draw lines for notes
            doc.setDrawColor(200, 200, 200);
            doc.line(15, noteY + 5, 195, noteY + 5);
            doc.line(15, noteY + 15, 195, noteY + 15);
            
            if (info.note) {
                doc.setFont("helvetica", "normal");
                doc.setFontSize(9);
                // Print user note on the line
                doc.text(info.note, 20, noteY + 12);
            }

            // Signature & Stamp Layering
            let signImg, stampImg;
            if (typeof SIGN_BASE64 !== 'undefined') signImg = await loadImage(SIGN_BASE64);
            if (typeof STAMP_BASE64 !== 'undefined') stampImg = await loadImage(STAMP_BASE64);
            
            let bottomY = noteY + 45; // Move down for signature block
            
            if (signImg) {
                // Signature image positioned above the line
                doc.addImage(signImg, 'PNG', 95, bottomY - 20, 55, 25);
                
                // Signature Line
                doc.setDrawColor(100, 100, 100);
                doc.line(100, bottomY + 5, 150, bottomY + 5);
                
                // Name & Designation
                doc.setTextColor(0, 0, 0);
                doc.setFont("helvetica", "normal");
                doc.setFontSize(14);
                doc.text("N. Harish", 125, bottomY + 12, null, null, "center");
                
                doc.setFontSize(9);
                doc.text("Authorized Signatory", 125, bottomY + 17, null, null, "center");
            }
            
            if (stampImg) {
                // Stamp goes to the far right
                doc.addImage(stampImg, 'PNG', 155, bottomY - 15, 38, 38);
            }

            const name = `Invoice_${new Date().getTime()}.pdf`;
            doc.save(name);
            showToast("Professional Vector Invoice Generated!", "success");
        } catch (error) {
            console.error("PDF Generate Error:", error);
            showToast("Error during PDF generation: " + error.message, "error");
        }
    }

    function showToast(message, type) {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = message;
        document.querySelectorAll('.toast-icon').forEach(icon => icon.classList.add('hidden'));
        const icon = document.querySelector(`.icon-${type}`);
        if (icon) icon.classList.remove('hidden');
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 5000);
    }
});
