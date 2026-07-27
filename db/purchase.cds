namespace db;
using {cuid,managed} from '@sap/cds/common';
using { Attachments } from '@cap-js/attachments';

entity Header : cuid,managed {
     pr_no : String(30) @readonly;
    req_name : String(30);
    dept : String(20);
    req_date : Date;
    Currency : String(3);
    @Measures.ISOCurrency : Currency
    Total_amount : Int64 @readonly;
    Status : String(10) @readonly; 
    items : Composition of many Item on items.headers = $self;
    attachments : Composition of many Attachments;
    statushistory : Composition of many StatusHistory on statushistory.request = $self;
    Notifications : Composition of many Notifications on Notifications.result = $self;
    auditlog: Composition of many auditlog on auditlog.AuditLog = $self;
}

entity Item : cuid,managed {
    mat_no : String(10) @mandatory;
    desc : String(50);
    quantity : Integer;
    unit_price : Integer;
    tot_price : Integer @readonly;
    headers : Association to Header;
}
entity StatusHistory:cuid {

    request      : Association to Header;
    pr_no    : String(30);
    oldStatus    : String(10);
    newStatus    : String(10);
    changedBy    : String(30);
    changedAt    : Timestamp;
}
entity Departments {
    key ID : String(10);
    Name : String(30);
}

entity Currencies {
    key ID : String(3);
    Name : String(20);
}

entity Notifications:cuid {
    result      : Association to Header;
     pr_no : String(30);
    message : String(100);
    Status : String(10);
    createdAt : Timestamp;
}
entity auditlog : cuid,managed {
    AuditLog : Association to Header;
     pr_no : String(30);
    ApprovalLevel:String(30);
    ApprovedBy : String(30);
    ApprovedAt : Timestamp;
    RejectedBy : String(30);
    RejectedAt : Timestamp;
}