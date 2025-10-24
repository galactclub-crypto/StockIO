// Copyright (c) 2025, mohamed amine souid and contributors
// For license information, please see license.txt

frappe.ui.form.on("Reception", {
	refresh(frm) {
		// Only show buttons if document is saved
		if (!frm.is_new()) {
			// Add "Create Technical Sheet" button if not yet created
			if (!frm.doc.technical_sheet_created) {
				frm.add_custom_button(__('Create Technical Sheet'), function() {
					create_technical_sheet(frm);
				}, __('Create')).addClass('btn-primary');
			}
			
			// Add "Create Invoice" button if not yet created (for direct product sales)
			if (!frm.doc.invoice_created) {
				frm.add_custom_button(__('Create Invoice (Direct Sale)'), function() {
					create_invoice_from_reception(frm);
				}, __('Create')).addClass('btn-success');
			}
			
			// If Technical Sheet exists, add button to view it
			if (frm.doc.technical_sheet) {
				frm.add_custom_button(__('View Technical Sheet'), function() {
					frappe.set_route('Form', 'Technical Sheet', frm.doc.technical_sheet);
				});
			}
			
			// If Invoice exists, add button to view it
			if (frm.doc.invoice) {
				frm.add_custom_button(__('View Invoice'), function() {
					frappe.set_route('Form', 'Invoice', frm.doc.invoice);
				});
			}
		}
	}
});

function create_technical_sheet(frm) {
	frappe.call({
		method: 'stockio.stockio.doctype.reception.reception.create_technical_sheet',
		args: {
			reception_name: frm.doc.name
		},
		callback: function(r) {
			if (r.message) {
				frappe.msgprint(__('Technical Sheet {0} created successfully', [r.message]));
				frm.reload_doc();
				// Navigate to the new Technical Sheet
				frappe.set_route('Form', 'Technical Sheet', r.message);
			}
		}
	});
}

function create_invoice_from_reception(frm) {
	frappe.call({
		method: 'stockio.stockio.doctype.reception.reception.create_invoice_from_reception',
		args: {
			reception_name: frm.doc.name
		},
		callback: function(r) {
			if (r.message) {
				frappe.msgprint(__('Invoice {0} created successfully', [r.message]));
				frm.reload_doc();
				// Navigate to the new Invoice
				frappe.set_route('Form', 'Invoice', r.message);
			}
		}
	});
}
