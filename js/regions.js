/* O'zbekiston viloyatlari va tumanlari + rasm bazasi. Koordinatalar — viloyat markazi (xarita boshlang'ich nuqtasi). */
(function(){
const R=(ll,d)=>({ll,d});
window.REGIONS={
 "Toshkent shahri":R([41.3111,69.2797],["Bektemir","Chilonzor","Mirobod","Mirzo Ulug'bek","Olmazor","Sergeli","Shayxontohur","Uchtepa","Yakkasaroy","Yashnobod","Yunusobod","Yangihayot"]),
 "Toshkent viloyati":R([41.0167,69.3417],["Nurafshon shahri","Angren shahri","Bekobod shahri","Chirchiq shahri","Olmaliq shahri","Ohangaron shahri","Yangiyo'l shahri","Bekobod tumani","Bo'stonliq","Bo'ka","Chinoz","Ohangaron tumani","Oqqo'rg'on","Parkent","Piskent","Qibray","Quyi Chirchiq","O'rta Chirchiq","Yangiyo'l tumani","Yuqori Chirchiq","Zangiota","Toshkent tumani"]),
 "Andijon viloyati":R([40.7821,72.3442],["Andijon shahri","Xonobod shahri","Andijon tumani","Asaka","Baliqchi","Bo'z","Buloqboshi","Izboskan","Jalaquduq","Marhamat","Oltinko'l","Paxtaobod","Qo'rg'ontepa","Shahrixon","Ulug'nor","Xo'jaobod"]),
 "Buxoro viloyati":R([39.7747,64.4286],["Buxoro shahri","Kogon shahri","Buxoro tumani","G'ijduvon","Jondor","Kogon tumani","Olot","Peshku","Qorako'l","Qorovulbozor","Romitan","Shofirkon","Vobkent"]),
 "Farg'ona viloyati":R([40.3842,71.7843],["Farg'ona shahri","Marg'ilon shahri","Qo'qon shahri","Quvasoy shahri","Beshariq","Bog'dod","Buvayda","Dang'ara","Farg'ona tumani","Furqat","Oltiariq","O'zbekiston tumani","Qo'shtepa","Quva","Rishton","So'x","Toshloq","Uchko'prik","Yozyovon"]),
 "Jizzax viloyati":R([40.1158,67.8422],["Jizzax shahri","Arnasoy","Baxmal","Do'stlik","Forish","G'allaorol","Mirzacho'l","Paxtakor","Sharof Rashidov","Yangiobod","Zafarobod","Zarbdor","Zomin"]),
 "Xorazm viloyati":R([41.55,60.6333],["Urganch shahri","Xiva shahri","Bog'ot","Gurlan","Qo'shko'pir","Shovot","Urganch tumani","Xazorasp","Xiva tumani","Yangiariq","Yangibozor","Tuproqqal'a"]),
 "Namangan viloyati":R([40.9983,71.6726],["Namangan shahri","Chortoq","Chust","Davlatobod","Kosonsoy","Mingbuloq","Namangan tumani","Norin","Pop","To'raqo'rg'on","Uchqo'rg'on","Uychi","Yangiqo'rg'on"]),
 "Navoiy viloyati":R([40.0844,65.3792],["Navoiy shahri","Zarafshon shahri","Karmana","Konimex","Navbahor","Nurota","Qiziltepa","Tomdi","Uchquduq","Xatirchi"]),
 "Qashqadaryo viloyati":R([38.8606,65.7891],["Qarshi shahri","Shahrisabz shahri","Chiroqchi","Dehqonobod","G'uzor","Kasbi","Kitob","Koson","Ko'kdala","Mirishkor","Muborak","Nishon","Qamashi","Qarshi tumani","Shahrisabz tumani","Yakkabog'"]),
 "Qoraqalpog'iston Respublikasi":R([42.4531,59.6103],["Nukus shahri","Taxiatosh shahri","Amudaryo","Beruniy","Bo'zatov","Chimboy","Ellikqal'a","Kegeyli","Mo'ynoq","Qanliko'l","Qorao'zak","Qo'ng'irot","Shumanay","Taxtako'pir","To'rtko'l","Xo'jayli"]),
 "Samarqand viloyati":R([39.6542,66.9597],["Samarqand shahri","Kattaqo'rg'on shahri","Bulung'ur","Ishtixon","Jomboy","Kattaqo'rg'on tumani","Narpay","Nurobod","Oqdaryo","Pastdarg'om","Paxtachi","Payariq","Qo'shrabot","Samarqand tumani","Toyloq","Urgut"]),
 "Sirdaryo viloyati":R([40.4897,68.7842],["Guliston shahri","Shirin shahri","Yangiyer shahri","Boyovut","Guliston tumani","Mirzaobod","Oqoltin","Sardoba","Sayxunobod","Sirdaryo tumani","Xovos"]),
 "Surxondaryo viloyati":R([37.2242,67.2783],["Termiz shahri","Angor","Bandixon","Boysun","Denov","Jarqo'rg'on","Muzrabot","Oltinsoy","Qiziriq","Qumqo'rg'on","Sariosiyo","Sherobod","Sho'rchi","Termiz tumani","Uzun"])
};
window.REGION_ALIAS={"Toshkent":"Toshkent shahri","Samarqand":"Samarqand viloyati","Buxoro":"Buxoro viloyati","Andijon":"Andijon viloyati","Farg'ona":"Farg'ona viloyati","Namangan":"Namangan viloyati"};
const U=id=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;
window.PHOTOS={
 toy:['1519741497674-611481863552','1511795409834-ef04bbd61622','1465495976277-4387d4b0b4c6'].map(U),
 konf:['1540575467063-178a50c2df87','1505373877841-8d25f7d46678','1511578314322-379afb476865'].map(U),
 sem:['1515187029135-18ee286d815b','1531482615713-2afd69097998','1524178232363-1fb2b075b655'].map(U),
 konsert:['1470229722913-7c0e2dbbafd3','1501386761578-eac5c94b800a','1459749411175-04bf5292ceea'].map(U),
 tugilgan:['1530103862676-de8c9debad1d','1558636508-e0db3814bd1d','1464349153735-7db50ed83c84'].map(U),
 korgazma:['1531243269054-5ebf6f34081e','1518998053901-5348d3961a04','1544967082-d9d25d867d66'].map(U),
 trening:['1552664730-d307ca884978','1517048676732-d65bc937f952','1522202176988-66273c2fd55f'].map(U),
 boshqa:['1492684223066-81342ee5ff30','1514525253161-7a46d19cd819','1511578314322-379afb476865'].map(U)
};
window.HERO_PHOTOS=['1492684223066-81342ee5ff30','1540575467063-178a50c2df87','1519741497674-611481863552'].map(id=>U(id).replace('w=900','w=700'));
})();
