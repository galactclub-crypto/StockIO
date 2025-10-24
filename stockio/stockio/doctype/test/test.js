// Copyright (c) 2025, mohamed amine souid and contributors
// For license information, please see license.txt

frappe.ui.form.on('Test', {
    refresh(frm) {
        if (!frm.doc.__islocal && !frm.doc.docstatus && frm.doc.statue !== 'In Progress' && frm.doc.statue !== 'Completed') {
            frm.add_custom_button(__('Start Working'), () => {
                // set value on client and save
                frappe.model.set_value(frm.doctype, frm.docname, 'statue', 'In Progress');
                frm.save();
    frm.add_custom_button(__('Start Workin'), () => {
    // your logic
}, 'btn-success');  // ✅ makes it green    
            });
        }
    }
});

