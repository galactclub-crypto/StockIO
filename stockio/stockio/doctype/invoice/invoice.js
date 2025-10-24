// Copyright (c) 2025, mohamed amine souid and contributors
// For license information, please see license.txt

frappe.ui.form.on("Invoice", {
	refresh(frm) {
		// Add "View Technical Sheet" button if technical_sheet exists
		if (frm.doc.technical_sheet) {
			frm.add_custom_button(__('View Technical Sheet'), function() {
				frappe.set_route('Form', 'Technical Sheet', frm.doc.technical_sheet);
			});
		}
		
		// Add "View Reception" button if reception exists
		if (frm.doc.reception) {
			frm.add_custom_button(__('View Reception'), function() {
				frappe.set_route('Form', 'Reception', frm.doc.reception);
			});
		}
	},
	
	echeance(frm) {
		// Auto-calculate due date based on échéance
		if (frm.doc.invoice_date && frm.doc.echeance) {
			let days = 0;
			switch(frm.doc.echeance) {
				case "Immediate":
					days = 0;
					break;
				case "7 Days":
					days = 7;
					break;
				case "15 Days":
					days = 15;
					break;
				case "30 Days":
					days = 30;
					break;
				case "60 Days":
					days = 60;
					break;
				case "90 Days":
					days = 90;
					break;
			}
			
			if (days > 0) {
				let due_date = frappe.datetime.add_days(frm.doc.invoice_date, days);
				frm.set_value('due_date', due_date);
			} else {
				frm.set_value('due_date', frm.doc.invoice_date);
			}
		}
	}
});
