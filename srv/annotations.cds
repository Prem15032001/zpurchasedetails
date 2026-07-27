using pur_srv from './purchase_srv';

annotate pur_srv.headers_pro with @UI.LineItem : [
    { Value : pr_no,Label : 'pur_no' },
    { Value : req_name,Label : 'req_name' },
    { Value : dept,Label : 'dept' },
    { Value : req_date,Label : 'req_date' },
   // { Value : Currency,Label : 'Currency' },
    { Value : Total_amount,Label : 'Total_amount' },
    { Value : Status,Label : 'Status' },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'submit',
        Label : 'Submit'
    },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'approve',
        Label : 'Approve'
    },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'reject',
        Label : 'Reject'
    },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'cancel',
        Label : 'Cancel'
    }
];

annotate pur_srv.headers_pro with @UI.Facets:[
    {
        $Type : 'UI.ReferenceFacet',
        Label : 'Header Details',
        Target : '@UI.Identification'
    },
    {
        $Type : 'UI.ReferenceFacet',
        Label : 'Item Details',
        Target : 'items/@UI.LineItem#items'
    }
];

annotate pur_srv.items_pro with @UI.LineItem#items : [
   // {Value : pr_no,Label : 'pur_no' },
    { Value : mat_no,Label : 'mat_no' },
    { Value : desc,Label : 'desc' },
    { Value : quantity,Label : 'quantity' },
    { Value : unit_price,Label : 'unit_price' },
    { Value : tot_price,Label : 'tot_price' }
];

annotate pur_srv.headers_pro with @UI.Identification : [
    {Value : pr_no,Label : 'pur_no' },
    { Value : req_name,Label : 'req_name' },
    { Value : dept,Label : 'dept' },
    { Value : req_date,Label : 'req_date' },
    { Value : Currency,Label : 'Currency' },
    { Value : Total_amount,Label : 'Total_amount' },
    { Value : Status,Label : 'Status' },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'submit',
        Label : 'Submit'
    },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'approve',
        Label : 'Approve'
    },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'reject',
        Label : 'Reject'
    },
    {
        $Type : 'UI.DataFieldForAction',
        Action : 'cancel',
        Label : 'Cancel'
    }
];

annotate pur_srv.items_pro with @UI.Facets : [
    {
        $Type : 'UI.ReferenceFacet',
        Label : 'Item Details',
        Target : '@UI.Identification'
    }
    ,
    {
        $Type : 'UI.ReferenceFacet',
        Label : 'Attachments',
        Target : 'attachments/@UI.LineItem'
    }
];
annotate pur_srv.items_pro with @UI.Identification : [
   // {Value : pr_no,Label : 'pur_no' },
    { Value : mat_no,Label : 'mat_no' },
    { Value : desc,Label : 'desc' },
    { Value : quantity,Label : 'quantity' },
    { Value : unit_price,Label : 'unit_price' },
    { Value : tot_price,Label : 'tot_price' }
];

annotate pur_srv.headers_pro with @UI.SelectionFields : [
   dept,Status,req_name,Total_amount,req_date
];

annotate pur_srv.headers_pro with {
    dept @Common.ValueListWithFixedValues:true
    @Common.ValueList: {
        CollectionPath: 'Departments',
        Parameters: [
            {
                $Type: 'Common.ValueListParameterInOut',
                LocalDataProperty: dept,
                ValueListProperty: 'ID'
            },
            {
                $Type: 'Common.ValueListParameterInOut',
                LocalDataProperty: dept,
                ValueListProperty: 'Name'
            }
        ]
    };
};

annotate pur_srv.headers_pro with {
    Currency @Common.ValueListWithFixedValues:true
    @Common.ValueList: {
        CollectionPath: 'Currencies',
        Parameters : [
            {
                $Type : 'Common.ValueListParameterInOut',
                LocalDataProperty : Currency,
                ValueListProperty : 'ID'
            },
            {
                $Type : 'Common.ValueListParameterInOut',
                LocalDataProperty : Currency,
                ValueListProperty : 'Name'
            }
        ]

    }    


}

