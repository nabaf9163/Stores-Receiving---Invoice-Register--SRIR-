# SRIR - Standard Operating Procedures (SOP)

**Document Control**
| Version | Date | Author |
|---------|------|--------|
| 1.0 | 2026-01-11 | Store Management |

---

## 1. Purpose

This SOP provides step-by-step procedures for using the Stores Receiving & Invoice Register (SRIR) application to manage incoming goods, record deliveries, and maintain accurate inventory records.

---

## 2. Scope

This procedure applies to:
- Store Managers
- Receiving Officers
- Inventory Clerks
- Any personnel involved in goods receiving

---

## 3. Definitions

| Term | Definition |
|------|------------|
| **SRA** | Stores Receiving Advice - document authorizing receipt of goods |
| **GRN** | Goods Received Note - confirmation of actual receipt |
| **PO** | Purchase Order - formal order for goods |
| **Programme** | Category of goods (ARV, TB, Malaria, etc.) |
| **Cold Chain** | Temperature-controlled supply chain items |

---

## 4. Procedures

### 4.1 System Access

#### 4.1.1 Opening the Application
1. Navigate to the SRIR folder on your computer
2. Double-click `index.html`
3. The application opens in your default browser
4. Verify the dashboard loads correctly

#### 4.1.2 Installing as Desktop App (Recommended)
1. Open `index.html` in Chrome or Edge
2. Look for the install icon (⊕) in the address bar
3. Click "Install"
4. Access from your Start menu or desktop

---

### 4.2 Initial Setup (First-Time Use)

#### 4.2.1 Configure Suppliers
1. Navigate to the **Settings** tab
2. Locate the **Suppliers** section
3. Type supplier name (e.g., "Central Medical Stores")
4. Click **Add**
5. Repeat for all regular suppliers

#### 4.2.2 Configure Programmes
1. In **Settings**, locate the **Programmes** section
2. Add all relevant programmes:
   - ARV (Antiretroviral)
   - TB (Tuberculosis)
   - Malaria
   - NTD (Neglected Tropical Diseases)
   - RMNCH (Reproductive, Maternal, Newborn, Child Health)
   - Other (as applicable)

#### 4.2.3 Configure Currencies
1. In **Settings**, locate the **Currencies** section
2. Add currencies used in invoicing:
   - GHS, USD, EUR, etc.

---

### 4.3 Recording a Stores Receiving Advice (SRA)

#### 4.3.1 Standard SRA Entry
1. Click **New Entry** tab
2. Ensure **Record SRA** is selected
3. Complete the following fields:

| Field | Description | Required |
|-------|-------------|----------|
| Date Received | Actual date goods arrived | ✅ Yes |
| Supplier | Select from dropdown | ✅ Yes |
| PO Number | Purchase order reference | No |
| Programme | Category of goods | ✅ Yes |
| Expected Delivery Date | When delivery was planned | No |
| Cold Chain | Toggle if temperature-sensitive | No |
| SRA Document | Upload photo/scan of SRA | No |
| Notes | Additional observations | No |

4. Click **Save SRA**
5. Confirm success message appears
6. Record the generated reference ID (e.g., SRA-2026-0001)

#### 4.3.2 Using Mobile Receiving Form (Field Receiving)
1. Send `receiving-form.html` link to receiving officer
2. Officer completes form on their mobile device
3. Officer clicks **Send via WhatsApp** or **Send via Email**
4. You receive the formatted receiving report

---

### 4.4 Importing from Receiving Report (WhatsApp/Email)

#### 4.4.1 Import Procedure
1. Receive WhatsApp/Email message from receiving officer
2. Copy the entire message
3. In SRIR, go to **New Entry → Import Report**
4. Paste the message into the text area
5. Click **Parse Report**
6. Review extracted data in the preview section
7. Edit any incorrect fields
8. Click **Save as SRA**
9. Verify success message

#### 4.4.2 Verification After Import
1. Go to **Register** tab
2. Locate the new SRA record
3. Click **View** to confirm all data is correct
4. Edit if necessary

---

### 4.5 Recording an Invoice

#### 4.5.1 Invoice Entry
1. Click **New Entry** tab
2. Select **Record Invoice**
3. Complete the following fields:

| Field | Description | Required |
|-------|-------------|----------|
| Linked SRA | Select the related SRA | ✅ Yes |
| Invoice Number | Supplier's invoice reference | ✅ Yes |
| Invoice Date | Date on invoice | ✅ Yes |
| Amount | Invoice value | ✅ Yes |
| Currency | Currency of invoice | ✅ Yes |
| Status | Pending/Partial/Received/Discrepancy | ✅ Yes |
| Qty Expected | Quantity per SRA | No |
| Qty Received | Actual quantity received | No |
| Invoice Document | Photo/scan of invoice | No |
| Delivery Notes | Observations about delivery | No |

4. Click **Save Invoice**

#### 4.5.2 Status Definitions

| Status | When to Use |
|--------|-------------|
| **Pending** | Invoice received, goods not yet verified |
| **Partial** | Only some items received, more expected |
| **Received** | All items received as per invoice |
| **Discrepancy** | Quantity or quality issues identified |

---

### 4.6 Searching and Viewing Records

#### 4.6.1 Using the Master Register
1. Navigate to **Register** tab
2. Use the search box to find records by:
   - Supplier name
   - PO number
   - Invoice number
   - Reference ID

#### 4.6.2 Applying Filters
1. **Type**: Filter by SRA or Invoice
2. **Status**: Filter by Pending/Partial/Received/Discrepancy
3. **Programme**: Filter by specific programme

#### 4.6.3 Viewing Record Details
1. Click **View** on any record
2. Review all details in the modal
3. Use **Print** for hard copy
4. Use **Delete** to remove (with confirmation)

---

### 4.7 Data Backup and Recovery

#### 4.7.1 Creating a Backup
1. Go to **Settings** tab
2. Under **Data Management**, click **Export Backup (JSON)**
3. Save the file with date: `SRIR_Backup_2026-01-11.json`
4. Store in a secure location (USB drive, cloud storage)

#### 4.7.2 Restoring from Backup
1. Go to **Settings** tab
2. Click **Import Backup**
3. Select the JSON backup file
4. Confirm the import
5. Verify data in Register

#### 4.7.3 Exporting for Reporting
1. Go to **Settings** tab
2. Click **Export to CSV**
3. Open in Excel or Google Sheets for analysis

---

### 4.8 Backup Schedule

| Frequency | Action | Responsibility |
|-----------|--------|----------------|
| **Daily** | Review dashboard for pending items | Store Manager |
| **Weekly** | Export JSON backup | Store Manager |
| **Monthly** | Archive backups to external drive | Store Manager |
| **Quarterly** | Audit records against physical stock | QA Team |

---

## 5. Troubleshooting

### 5.1 Common Issues

| Problem | Solution |
|---------|----------|
| App won't open | Try a different browser (Chrome/Edge) |
| Data not saving | Check browser storage permissions |
| Import not parsing | Ensure message format matches expected |
| Supplier missing | Add via Settings before creating SRA |

### 5.2 Data Recovery
If data appears lost:
1. Check browser hasn't cleared storage
2. Restore from most recent JSON backup
3. Contact IT support if issue persists

---

## 6. Security Considerations

1. **Physical Security**: Lock computer when away
2. **Regular Backups**: Prevent data loss
3. **Access Control**: Only authorized personnel should use the system
4. **Audit Trail**: Review dashboard regularly for unauthorized entries

---

## 7. Revision History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-01-11 | Initial release |

---

## 8. Support Contact

For technical support, training, or feature requests:

**Nabaf MedInfo Ltd**  
🌐 Website: [nabaf-medinfo-ltd.com](https://nabaf-medinfo-ltd.com)

---

**Document End**
