// Copyright (c) 2025, mohamed amine souid and contributors
// For license information, please see license.txt

frappe.ui.form.on("Services Needed", {
	service: function(frm, cdt, cdn) {
		let row = locals[cdt][cdn];
		if (row.service) {
			// Fetch price from service
			frappe.db.get_value('Service', row.service, 'price', (r) => {
				if (r && r.price) {
					frappe.model.set_value(cdt, cdn, 'price', r.price);
				}
			});
		}
	},

	price: function(frm, cdt, cdn) {
		calculate_price_ht(cdt, cdn);
		trigger_parent_calculation(frm);
	},

	tva: function(frm, cdt, cdn) {
		calculate_price_ht(cdt, cdn);
		trigger_parent_calculation(frm);
	},

	remise: function(frm, cdt, cdn) {
		trigger_parent_calculation(frm);
	}
});

function calculate_price_ht(cdt, cdn) {
	let row = locals[cdt][cdn];

	if (row.price && row.tva !== undefined && row.tva !== null && row.tva !== "") {
		// Price HT = Price TTC / (1 + TVA/100)
		let tva_rate = parseFloat(row.tva) / 100;
		let price_ht = row.price / (1 + tva_rate);

		// Round to 5 decimal places for precision
		price_ht = Math.round(price_ht * 100000) / 100000;

		frappe.model.set_value(cdt, cdn, 'price_ht', price_ht);
	}
}

function trigger_parent_calculation(frm) {
	// Trigger parent form calculation if it exists
	if (frm && frm.doc.doctype === "Technical Sheet") {
		// Small delay to ensure the value is set before calculation
		setTimeout(() => {
			if (frm.script_manager && frm.script_manager.trigger) {
				frm.script_manager.trigger("calculate_totals");
			}
		}, 100);
	}
}
