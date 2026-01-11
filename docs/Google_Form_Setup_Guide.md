# SRIR - Google Form Setup Guide

This guide helps you create a Google Form for field data capture that syncs with the SRIR web app.

---

## 🎯 Why Use Google Form + SRIR Web App?

| Tool | Use Case |
|------|----------|
| **Google Form** | Quick mobile capture when on-the-go or in the field |
| **SRIR Web App** | Master register, reports, offline use, document storage |

**Workflow**: Capture in Google Form → Export CSV → Import into SRIR

---

## 📋 Step 1: Create the Google Form

1. Go to [forms.google.com](https://forms.google.com)
2. Click **+ Blank** to create a new form
3. Name it: **SRA & Invoice Capture Form**

---

## 📝 Step 2: Add These Exact Fields

### Section 1: Basic Information

| # | Field Name | Type | Required | Options/Validation |
|---|------------|------|----------|-------------------|
| 1 | **Record Type** | Multiple choice | ✅ | `SRA`, `Invoice` |
| 2 | **Date** | Date | ✅ | - |
| 3 | **Supplier** | Short answer | ✅ | - |
| 4 | **PO Number** | Short answer | ❌ | - |
| 5 | **Programme** | Dropdown | ✅ | (Add your programmes: ARV, TB, Malaria, etc.) |

---

### Section 2: SRA-Specific Fields
> Add section logic: Show only if "Record Type" = "SRA"

| # | Field Name | Type | Required | Options |
|---|------------|------|----------|---------|
| 6 | **Expected Delivery Date** | Date | ❌ | - |
| 7 | **Cold Chain Required** | Multiple choice | ✅ | `Yes`, `No` |
| 8 | **SRA Document Photo** | File upload | ❌ | Images only |

---

### Section 3: Invoice-Specific Fields
> Add section logic: Show only if "Record Type" = "Invoice"

| # | Field Name | Type | Required | Options |
|---|------------|------|----------|---------|
| 9 | **Invoice Number** | Short answer | ✅ | - |
| 10 | **Invoice Amount** | Short answer | ✅ | - |
| 11 | **Currency** | Dropdown | ✅ | `USD`, `GHS`, `ZAR`, etc. |
| 12 | **Status** | Dropdown | ✅ | `Pending`, `Partial`, `Received`, `Discrepancy` |
| 13 | **Quantity Expected** | Short answer | ❌ | Number validation |
| 14 | **Quantity Received** | Short answer | ❌ | Number validation |
| 15 | **Invoice Document Photo** | File upload | ❌ | Images only |

---

### Section 4: Additional Info

| # | Field Name | Type | Required |
|---|------------|------|----------|
| 16 | **Notes** | Paragraph | ❌ |
| 17 | **Entered By** | Short answer | ✅ |

---

## ⚙️ Step 3: Form Settings

1. Click **Settings** (gear icon)
2. Under **Responses**:
   - ✅ Collect email addresses (optional - for accountability)
   - ✅ Allow response editing (helpful for corrections)
3. Under **Presentation**:
   - Add a confirmation message: "Record saved! Remember to sync weekly."

---

## 📊 Step 4: Link to Google Sheet

1. In the form, go to **Responses** tab
2. Click the **Google Sheets icon** (green)
3. Create a new spreadsheet named: **SRIR Responses**

Your responses will now auto-populate into the spreadsheet!

---

## 📥 Step 5: Export & Import to SRIR Web App

### Exporting from Google Sheets

1. Open your **SRIR Responses** spreadsheet
2. Go to **File → Download → Comma Separated Values (.csv)**
3. Save the file

### Importing into SRIR

1. Open the SRIR web app
2. Go to **Settings** tab
3. Click **Import from Google Sheet**
4. Select your downloaded CSV file
5. Done! Records are now in your master register

---

## 🔄 Recommended Sync Schedule

| Frequency | Action |
|-----------|--------|
| **Daily** | Review new form submissions |
| **Weekly** | Export CSV and import into SRIR |
| **Monthly** | Full JSON backup of SRIR |

---

## 📱 Share the Form

1. Click **Send** button in Google Forms
2. Choose sharing method:
   - 📧 Email link to staff
   - 🔗 Copy link for WhatsApp groups
   - 📱 QR code for quick mobile access

---

## ✅ Form Preview Checklist

Before sharing, verify:
- [ ] All required fields marked correctly
- [ ] Programmes dropdown matches your actual programmes
- [ ] Currencies dropdown matches your currencies
- [ ] Section logic works (SRA/Invoice fields show/hide correctly)
- [ ] Test submission works and appears in linked Sheet

---

## 💡 Pro Tips

1. **Bookmark on phones**: Have staff save the form link to their home screen
2. **Offline capture**: Use Google Forms offline mode (limited functionality)
3. **Photo quality**: Train staff to take clear, well-lit document photos
4. **Naming convention**: Use consistent supplier names for better filtering

---

## 🔗 Quick Links to Create

After setup, save these links:
- **Form URL** (for submitters): `https://forms.gle/your-form-id`
- **Sheet URL** (for viewing): `https://docs.google.com/spreadsheets/d/your-sheet-id`
- **Edit Form URL** (admin only): `https://docs.google.com/forms/d/your-form-id/edit`
