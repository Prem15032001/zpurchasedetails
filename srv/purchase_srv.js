const cds = require('@sap/cds');
const { SELECT, UPDATE, INSERT } = require('@sap/cds/lib/ql/cds-ql');
//const { SELECT } = require('@sap/cds/lib/ql/cds-ql');
//const { SELECT } = require('@sap/cds/lib/ql/cds-ql');
module.exports = cds.service.impl(async function(){
    
    //Rule 2
    this.before(['CREATE','UPDATE'],'headers_pro',(req) => {
        if(req.data.items){
          for(const i of req.data.items){
            if(i.quantity < 0){ 
                req.error('quantity should be greater than 0');
            }
            if(i.quantity === null){
                req.error('quantity should not be empty');
            }
            // Rule 14
            if(i.quantity > 100){
                req.error('quantity should not exceed 100');
            }
        }
    }
    });
//Rule 3
    this.before(['CREATE','UPDATE'],'headers_pro',(req) => {
        if(req.data.items){
          for(const i of req.data.items){
            if(i.unit_price < 0){ 
                req.error('unit price should be greater than 0');
            }
            if(i.unit_price === null){
                req.error('unit price should not be empty');
            }
            // Rule 15
            //Rule 16 Not necessary
            if(i.unit_price > 100000 && i.unit_price > 0){
                req.error('unit price should not exceed 100000');
            }
        }
    }
    });
//Rule 4
    this.before(['CREATE','UPDATE'],'headers_pro',(req) => {
        if(req.data.items){
            for(const i of req.data.items){
                total_price = i.quantity * i.unit_price;
                i.tot_price = total_price;
            }

        }
    });
//Rule 5 + Rule 16
this.before(['CREATE','UPDATE'],'headers_pro',(req) => {
     let total = 0;
    if(req.data.items){
        for(const i of req.data.items){
            total = total + i.tot_price + 0.18;
            
        }
        req.data.Total_amount = total;
    }
    
    
});

//Rule 23 as Total amount is automatically calculated then why this 23 rule is required.
this.before(['CREATE','UPDATE'],'headers_pro',(req) => {
    const items = req.data.items;
    for(const i of items){
        if(i.tot_price < 100){
            req.error('Total price of each item should be more than 100');
        }

    }
});


//Rule 8
this.before('UPDATE','headers_pro',async (req) => {
    const pur_ID = req.params[0].ID;
        const pur_req = await SELECT.from('Header').where({ID : pur_ID});
    if(pur_req[0].Status !== 'Draft'){
        req.error('It can only be updated if the status is Draft');
    }
});

//Rule 9
   this.before('CREATE','headers_pro',async (req) => {
    const year = new Date().getFullYear();
    const pur_no = `PR-${year}-`;
    const last = await SELECT.one.from('Header').columns('pr_no').
    where(`pr_no like '${pur_no}%'`).orderBy('pr_no desc');
    
    if(last && last.pr_no){
        const lastNumber = parseInt(last.pr_no.split('-')[2]);
        next = lastNumber + 1;
    }

    const seq = String(next).padStart(6, '0');
    req.data.pr_no = `${pur_no}${seq}`;
   });

//Rule 1
//But somewhat not getting because as items becomes empty always
  this.before(['CREATE','UPDATE'], 'headers_pro', async (req) => {
    const items = req.data.items;
    //  const items12 = await SELECT.from('Item').where({ID: req.data.ID});
    //  req.error(items12);
    if (items.length === 0) {
        req.error('Atleast one purchase item need to be there in the purchase order');
    }
});

    //Rule 21
    this.before(['UPDATE','DELETE'],'headers_pro', async (req) => {
        const header = await SELECT.from('Header').where({ID: req.params[0].ID});
        if(['Approved','Rejected','Cancelled'].includes(header[0].Status)){
            req.error(`Cannot create,update or delete a purchase request with status ${header[0].Status}`);
        }

    });
    //Rule 24
    this.before('DELETE', 'headers_pro', async (req) => {
        if(req.user.id ==='Manager'){
            req.error('Only Admins can delete the requests');
        }
        const header = await SELECT.from('Header').where({ID: req.params[0].ID});
        if(header[0].Status === 'Submitted'){
            req.error('Cannot delete an item from a purchase request that is in Submitted status');
        }
        if(header[0].Status === 'Approved'){
            req.error('Cannot delete an item from a purchase request that is in Approved status');
        }
    });

    this.before(['CREATE','UPDATE'], 'headers_pro', async (req) => {
        if(req.user.id === 'Manager'){
            req.error('Only Admins or Employees can edit or create');
        }
        const items = req.data.items;
        //Rule 13
        //for the length i need to ask.
        for(const i of items){
            if(!i.desc){
                req.error('Material description should not be empty');
            }
            if(i.desc?.trim().length < 10){
                req.error('Material description should be at least 10 characters long');
            }
        }

    });
     //Rule 10
    this.before(['CREATE','UPDATE'], 'headers_pro',async (req) => {
        const items = req.data.items;
        if(items.length > 10){
            req.error('A purchase request can have a maximum of 10 items');
        }
    });
    
//Rule 11
// this.before(['CREATE','UPDATE'], 'headers_pro',async(req) => {
//     const header = await SELECT.from('Header').where({ID: req.params[0].ID});
//     const items = await SELECT.from('Item').where({headers_ID: header.ID});
//     const sevenDaysAgo = new Date();
//     sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
//     const pre_header = await SELECT.from('Header').where({req_name: header.req_name, dept: header.dept});
//     for(const h of pre_header){
//         if(h.ID === header.ID) continue;
//         if(new Date(h.req_date) >= sevenDaysAgo){
//             const olditems = await SELECT.from('Item').where({headers_ID: h.ID});
//             for(const i of items){
//                 const duplicate = olditems.find(olditem => olditem.mat_no === i.mat_no && olditem.quantity === i.quantity);
//                 if(duplicate){
//                     req.error(`Duplicate material number ${i.mat_no} with same quantity ${i.quantity} found in a purchase request created within the last 7 days`);
//                 }
//             }
//         }
//     }
// });

    //Rule 28
    this.before('READ','headers_pro', async (req) => {
        const headers = await SELECT.from('Header').where({Status:'Draft'});
        //const pur_req = await SELECT.from('Header').where({ID : req.params[0].ID});
        const today = new Date();
        for(const h of headers){
            const reqdate = new Date(h.req_date);
            const diffdays = Math.floor((today - reqdate) / (1000 * 60 * 60 * 24));
            if(diffdays > 30){
                await UPDATE('Header').set({Status : 'Expired'}).where({ID : h.ID});
                await INSERT.into('StatusHistory').entries({
                
                pr_no: headers[0].pr_no,
                oldStatus:headers[0].Status,
                newStatus: 'Expired',
                changedBy: req.user.id,
                changedAt: new Date().toISOString()
            });  
            }
        }
    });


    this.before(['CREATE','UPDATE'], 'headers_pro',(req) => {
        let materials = new Set();
        const items = req.data.items;
        for(const i of items){
            //Rule 7
            if(materials.has(i.mat_no)){
                req.error('Duplicate material numbers are not allowed');
            }
            materials.add(i.mat_no);
        }
    });

    // Rule 22
    this.before(['CREATE','UPDATE'], 'headers_pro',(req) => {
        const reqdate = req.data.req_date;
        const today = new Date().toISOString().split('T')[0];
        if(!reqdate){
            req.error('Requested date should not be empty');
        }
        if(reqdate > today){
            req.error('Requested date should not be in the future');
        }
    });

    //Rule 29
    this.before(['CREATE','UPDATE'], 'headers_pro',(req) => {
        const items = req.data.items;
        for(const i of items){
            if(i.tot_price > 100000){
                if(!req.data.attachments || req.data.attachments.length === 0){
                    req.error('If Total Amount exceeds ₹1,00,000, supporting document attachment is mandatory like pdf,jpg,png files');
                    break;
                }
            }
        }

    });

// Custom actions for submit, approve, and reject
    this.on('submit','headers_pro', async(req) => {
         const pur_ID = req.params[0].ID;
        const pur_req = await SELECT.from('Header').where({ID : pur_ID});
       //  req.error(req.user.id);
        if(pur_req[0].Status === 'Submitted'){
            req.info('Purchase request Status is already submitted');
            return 'Purchase request Status is already submitted';
        }
        if(pur_req[0].Status === 'Approved'){
            req.error('Purchase request Status can be approved after submitting');
            return 'Purchase request Status is already approved';
        }

        if(pur_req[0].Status === 'Draft'){
           
            await UPDATE('Header').set({Status : 'Submitted'}).where({ID : pur_ID});
            //Rule 26 History Tracking
            await INSERT.into('StatusHistory').entries({
                
                pr_no: pur_req[0].pr_no,
                oldStatus: pur_req[0].Status,
                newStatus: 'Submitted',
                changedBy: req.user.id,
                changedAt: new Date().toISOString()
            });
            //Notification insertion
        const pur_ord = await SELECT.from('Header').where({ID : pur_ID});
        await INSERT.into('Notifications').entries({
            pr_no: pur_ord[0].pr_no,
            message:`Purchase request ${pur_ord[0].pr_no} has been submitted.`,
            created_at: new Date().toISOString(),
            status: 'Submitted'
        });

            req.notify('Purchase request Status is submitted');
            return 'Purchase request Status is submitted successfully';
        }
     });
    
     this.on('approve','headers_pro', async(req) => {
        const pur_ID = req.params[0].ID;
        const pur_req = await SELECT.from('Header').where({ID : pur_ID});
        
        if(req.user.id === 'Employee')
        {
            req.error('Only Managers and Admins can be approved');
        }
        if(pur_req[0].Status === 'Approved'){   
            req.notify('Purchase request Status is already approved');
            return 'Purchase request Status is already approved';
        }

        if(pur_req[0].Status === 'Draft'){
            req.error('Purchase request Status can be approved after submitting');
            return 'Purchase request Status is in draft status';
        }
        if(pur_req[0].Status === 'Submitted'){
            await UPDATE('Header').set({Status : 'Approved'}).where({ID : pur_ID});
            //Rule 26 History Tracking
            await INSERT.into('StatusHistory').entries({
                
                pr_no: pur_req[0].pr_no,
                oldStatus: pur_req[0].Status,
                newStatus: 'Approved',
                changedBy: req.user.id,
                changedAt: new Date().toISOString()
            });
        if(pur_req[0].Total_amount > 0)
        {
            if(pur_req[0].Total_amount > 0 && pur_req[0].Total_amount <= 10000)
            {
                //Audit Insertion based on the rule 17
                await INSERT.into('auditlog').entries({
                pr_no:pur_req[0].pr_no,
                ApprovalLevel:'Manager',
                ApprovedBy:req.user.id,
                ApprovedAt:new Date().toISOString(),
            });
            }
            else if(pur_req[0].Total_amount > 10000 && pur_req[0].Total_amount <= 50000)
            {
                await INSERT.into('auditlog').entries({
                pr_no:pur_req[0].pr_no,
                ApprovalLevel:'Senior Manager',
                ApprovedBy:req.user.id,
                ApprovedAt:new Date().toISOString(),
            });
            }
            else {
                await INSERT.into('auditlog').entries({
                pr_no:pur_req[0].pr_no,
                ApprovalLevel:'Director',
                ApprovedBy:req.user.id,
                ApprovedAt:new Date().toISOString(),
            });
            }
        }
            
            //Notification insertion
        const pur_ord = await SELECT.from('Header').where({ID : pur_ID});
        await INSERT.into('Notifications').entries({
            pr_no: pur_ord[0].pr_no,
            message:`Purchase request ${pur_ord[0].pr_no} has been approved.`,
            created_at: new Date().toISOString(),
            status: 'Approved'
        });

            req.notify('Purchase request Status is approved');
            return 'Purchase request Status is already approved';
        }
     });
     this.on('reject','headers_pro', async(req) => {
        const pur_ID = req.params[0].ID;
        const pur_req = await SELECT.from('Header').where({ID : pur_ID});
        if(req.user.id === 'Employee')
        {
            req.error('Only Managers and Admins can be Rejected');
        }
        if(pur_req[0].Status === 'Draft'){
            req.error('Purchase request Status can be rejected after submitting');
            return 'Purchase request Status is in draft status';
        }
        if(pur_req[0].Status === 'Approved'){
            req.error('Purchase request Status cannot be rejected after approval');
            return 'Purchase request Status is already approved';
        }
        if(pur_req[0].Status === 'Submitted'){
            await UPDATE('Header').set({Status : 'Rejected'}).where({ID : pur_ID});
            //Rule 26 History Tracking
            await INSERT.into('StatusHistory').entries({
                
                pr_no: pur_req[0].pr_no,
                oldStatus: pur_req[0].Status,
                newStatus: 'Rejected',
                changedBy: req.user.id,
                changedAt: new Date().toISOString()
            });
            if(pur_req[0].Total_amount > 0)
        {
            if(pur_req[0].Total_amount > 0 && pur_req[0].Total_amount <= 10000)
            {
                //Audit Insertion based on the rule 17
                await INSERT.into('auditlog').entries({
                pr_no:pur_req[0].pr_no,
                ApprovalLevel:'Manager',
                RejectedBy:req.user,id,
                RejectedAt:new Date().toISOString(),
            });
            }
            else if(pur_req[0].Total_amount > 10000 && pur_req[0].Total_amount <= 50000)
            {
                await INSERT.into('auditlog').entries({
                pr_no:pur_req[0].pr_no,
                ApprovalLevel:'Senior Manager',
                RejectedBy:req.user.id,
                RejectedAt:new Date().toISOString(),
            });
            }
            else {
                await INSERT.into('auditlog').entries({
                pr_no:pur_req[0].pr_no,
                ApprovalLevel:'Director',
                RejectedBy:req.user.id,
                RejectedAt:new Date().toISOString(),
            });
            }
        }
            //Notification insertion
        const pur_ord = await SELECT.from('Header').where({ID : pur_ID});
        await INSERT.into('Notifications').entries({
            pr_no: pur_ord[0].pr_no,
            message:`Purchase request ${pur_ord[0].pr_no} has been rejected.`,
            created_at: new Date().toISOString(),
            status: 'Rejected'
        });
            req.notify('Purchase request Status is rejected');
            return 'Purchase request Status is rejected';
        }
    });

    // Rule 20
    this.on('cancel','headers_pro', async(req) => {
        const pur_ID = req.params[0].ID;
        const pur_req = await SELECT.from('Header').where({ID : pur_ID});
        if(req.user.id === 'Manager' || req.user.id === 'Employee'){
            req.error('Only Admins can cancel the request');
        }
        if(pur_req[0].Status === 'Approved'){
            req.error('Purchase request cannot be cancelled after approval');
            return 'Purchase request cannot be cancelled after approval';
        }

        if(pur_req[0].Status === 'Submitted'){
            await UPDATE('Header').set({Status : 'Cancelled'}).where({ID : pur_ID});

            //Rule 26 History Tracking
            await INSERT.into('StatusHistory').entries({
                
                pr_no: pur_req[0].pr_no,
                oldStatus: pur_req[0].Status,
                newStatus: 'Cancelled',
                changedBy: req.user.id,
                changedAt: new Date().toISOString()
            });

            //Notification insertion
        const pur_ord = await SELECT.from('Header').where({ID : pur_ID});
        await INSERT.into('Notifications').entries({
            pr_no: pur_ord[0].pr_no,
            message:`Purchase request ${pur_ord[0].pr_no} has been cancelled.`,
            created_at: new Date().toISOString(),
            status: 'Cancelled'
        });

            req.notify('Purchase request is Cancelled');
            return 'Purchase request is Cancelled';
        }
        if(pur_req[0].Status === 'Draft'){
            await UPDATE('Header').set({Status : 'Cancelled'}).where({ID : pur_ID});
            //Rule 26 History Tracking
            await INSERT.into('StatusHistory').entries({
                pr_no: pur_req[0].pr_no,
                oldStatus: pur_req[0].Status,
                newStatus: 'Cancelled',
                changedBy: req.user.id,
                changedAt: new Date().toISOString()
            });

            //Notification insertion
        const pur_ord = await SELECT.from('Header').where({ID : pur_ID});
        await INSERT.into('Notifications').entries({
            pr_no: pur_ord[0].pr_no,
            message:`Purchase request ${pur_ord[0].pr_no} has been cancelled.`,
            created_at: new Date().toISOString(),
            status: 'Cancelled'
        });
            req.notify('Purchase request is Cancelled');
            return 'Purchase request is Cancelled';
        }
    }); 

    //Rule 12
    const validDepartments = ['Finance', 'HR', 'IT', 'Procurement', 'Manufacturing'];
    this.before(['CREATE', 'UPDATE'], 'headers_pro', (req) => {
        const dept = req.data.dept;
        if (!validDepartments.includes(dept)) {
            req.error(`Invalid department: ${dept}. Valid departments are: ${validDepartments.join(', ')}`);
        }
    });
    //Validation for currency
    const validCurrencies = ['USD', 'EUR', 'INR','GBP', 'JPY', 'AUD','CAD', 'CHF', 'CNY', 'SGD', 'AED'];
    this.before(['CREATE', 'UPDATE'], 'headers_pro', (req) => {
        const currency = req.data.Currency;
        if (!validCurrencies.includes(currency)) {
            req.error(`Invalid currency: ${currency}. Valid currencies are: ${validCurrencies.join(', ')}`);
        }
    });

    //For status updating
    this.before('CREATE', 'headers_pro', (req) => {
        const status = req.data.Status;
        if(!status){
            req.data.Status = 'Draft';
        //     //Rule 21
        //     this.before(['CREATE', 'UPDATE'], 'headers_pro', async (req) => {
        //         const header = await SELECT.from('Header').where({ID: req.params[0].ID});
        // if(['Approved','Rejected','Cancelled'].includes(header[0].Status)){
        //     req.error(`Cannot create,update or delete a purchase request with status ${header[0].Status}`);
        // }
        //     });
            
         }

    });

    //Notification insertion
    // this.on('submit','headers_pro', async(req) => {
    //     const pur_ord = await SELECT.from('Header').where({ID : req.params[0].ID});
    //     await INSERT.into('Notifications').entries({
    //         pr_no: pur_ord[0].pr_no,
    //         message:`Purchase request ${pur_ord[0].pr_no} has been submitted.`,
    //         created_at: new Date().toISOString(),
    //         status: 'Submitted'
    //     });

    // });

    // this.on('approve','headers_pro', async(req) => {
    //     const pur_ord = await SELECT.from('Header').where({ID : req.params[0].ID});
    //     await INSERT.into('Notifications').entries({
    //         pr_no: pur_ord[0].pr_no,
    //         message:`Purchase request ${pur_ord[0].pr_no} has been approved.`,
    //         created_at: new Date().toISOString(),
    //         status: 'Approved'
    //     });

    // });

    // this.on('reject','headers_pro', async(req) => {
    //     const pur_ord = await SELECT.from('Header').where({ID : req.params[0].ID});
    //     await INSERT.into('Notifications').entries({
    //         pr_no: pur_ord[0].pr_no,
    //         message:`Purchase request ${pur_ord[0].pr_no} has been rejected.`,
    //         created_at: new Date().toISOString(),
    //         status: 'Rejected'
    //     });

    // });    

    
});