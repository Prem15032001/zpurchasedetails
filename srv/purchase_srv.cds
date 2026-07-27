using db from '../db/purchase';
//using { Attachments } from '@cap-js/attachments';
 @requires: 'authenticated-user'
service pur_srv {
    //  @restrict:[{
    //     grant : ['READ'],
    //     to:'ManagerRole'

    // },
    // {
    //     grant : '*',
    //     to:'AdminRole'
    // },
    // {
    //     grant : ['READ','CREATE','UPDATE'],
    //     to:'EmployeeRole'
    // }]
    //Need to do 
    @odata.draft.enabled
    entity headers_pro as projection on db.Header
    actions {
        // @restrict:[{
        //     grant : 'EXECUTE',
        //     to:'ManagerRole'
        //     },
        //     {
        //         grant:'EXECUTE',
        //         to:'EmployeeRole'
        //     }]
        //@restrict:{grant:'Execute',to:'EmployeeRole'}
        action submit() returns String;
        // @restrict:[{
        //     grant : 'EXECUTE',to:'ManagerRole'
        //     }]
       // @restrict:{grant : 'Exceute',to:'AdminRole'}
        action approve( comments : String ) returns String;
        // @restrict:[{
        //         grant:'EXECUTE',to:'ManagerRole'
        //     }]
        action reject( comments : String @mandatory ) returns String;
        action cancel() returns String;
    }
    entity items_pro as projection on db.Item;
    entity Departments as projection on db.Departments;
    entity Currencies as projection on db.Currencies;
}