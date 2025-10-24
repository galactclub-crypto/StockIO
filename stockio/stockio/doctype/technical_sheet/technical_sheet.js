// Copyright (c) 2025, mohamed amine souid and contributors
// For license information, please see license.txt

frappe.ui.form.on("Technical Sheet", {
	refresh(frm) {
		
	
		calculate_total_ttc(frm);
		
		// Add "View Reception" button if reception exists
		if (frm.doc.reception) {
			frm.add_custom_button(__('View Reception'), function() {
				frappe.set_route('Form', 'Reception', frm.doc.reception);
			});
		}
		
		// Add "Create Invoice" button if submitted
		if (frm.doc.docstatus === 1) {
			// Check if invoice already exists
			frappe.call({
				method: 'frappe.client.get_list',
				args: {
					doctype: 'Invoice',
					filters: {
						technical_sheet: frm.doc.name
					},
					limit: 1
				},
				callback: function(r) {
					if (r.message && r.message.length > 0) {
						// Invoice exists - show "View Invoice" button
						frm.add_custom_button(__('View Invoice'), function() {
							frappe.set_route('Form', 'Invoice', r.message[0].name);
						});
					} else {
						// No invoice - show "Create Invoice" button
						frm.add_custom_button(__('Create Invoice'), function() {
							create_invoice(frm);
						}).addClass('btn-primary');
					}
				}
			});
		}
	}
});

function create_invoice(frm) {
	frappe.call({
		method: 'stockio.stockio.doctype.invoice.invoice.create_invoice_from_technical_sheet',
		args: {
			technical_sheet_name: frm.doc.name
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

// Trigger calculation when parts_needed table changes
frappe.ui.form.on("Parts Needed", {
	parts_needed_add(frm) {
		calculate_total_ttc(frm);
	},
	parts_needed_remove(frm) {
		calculate_total_ttc(frm);
	},
	pu_ttc(frm, cdt, cdn) {
		calculate_total_ttc(frm);
	},
	qte(frm, cdt, cdn) {
		calculate_total_ttc(frm);
	},
	remise(frm, cdt, cdn) {
		calculate_total_ttc(frm);
	}
});

// Trigger calculation when services_needed table changes
frappe.ui.form.on("Services Needed", {
	services_needed_add(frm) {
		calculate_total_ttc(frm);
	},
	services_needed_remove(frm) {
		calculate_total_ttc(frm);
	},
	price(frm, cdt, cdn) {
		calculate_total_ttc(frm);
	},
	remise(frm, cdt, cdn) {
		calculate_total_ttc(frm);
	}
});

function calculate_total_ttc(frm) {
	let total_ttc = 0;

	// Calculate from Parts Needed
	if (frm.doc.parts_needed) {
		frm.doc.parts_needed.forEach(function(part) {
			if (part.pu_ttc && part.qte) {
				let line_total = part.pu_ttc * part.qte;
				// Apply discount if present
				if (part.remise && part.remise > 0) {
					line_total = line_total * (1 - part.remise / 100);
				}
				total_ttc += line_total;
			}
		});
	}

	// Calculate from Services Needed
	if (frm.doc.services_needed) {
		frm.doc.services_needed.forEach(function(service) {
			if (service.price) {
				let line_total = service.price;
				// Apply discount if present
				if (service.remise && service.remise > 0) {
					line_total = line_total * (1 - service.remise / 100);
				}
				total_ttc += line_total;
			}
		});
	}

	// Round and set value
	total_ttc = Math.round(total_ttc * 100) / 100;
	frm.set_value('total_ttc', total_ttc);
}

frappe.ui.form.on('Technical Sheet', {
    refresh(frm) {
        if (!frm.doc.__islocal && !frm.doc.docstatus && frm.doc.workflow_state !== 'In Progress' && frm.doc.statue !== 'Completed') {
            frm.add_custom_button(__('Start Working'), () => {
				
                // set value on client and save
                frappe.model.set_value(frm.doctype, frm.docname, 'workflow_state', 'In Progress');
                frm.save();
				
        
            });
			btn.addClass('btn-success');
        } 
    } 
}); 
