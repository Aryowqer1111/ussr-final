const fs = require('fs');
let code = fs.readFileSync('src/constants.ts', 'utf-8');
const additions = {
  machine_tools: ['rsfsr_msk','rsfsr_len','rsfsr_sve','ua_kharkiv','by_minsk','ua_dnipropetrovsk','rsfsr_nsk','rsfsr_perm','ua_zaporizhzhia','rsfsr_chelyabinsk'],
  cotton: ['uz_tashkent','uz_fergana','uz_samarkand','tm_ashgabat','tj_dushanbe','kg_frunze','ua_odessa','md_kishinev','az_baku','rsfsr_stavropol'],
  chemicals: ['rsfsr_perm','az_sumgait','by_minsk','ua_donetsk','rsfsr_samara','rsfsr_volgograd','lv_daugavpils','lt_kaunas','kz_pavlodar','rsfsr_saratov'],
  vehicles_civil: ['rsfsr_msk','rsfsr_samara','ua_kharkiv','by_minsk','rsfsr_nsk','rsfsr_len','ua_zaporizhzhia','rsfsr_chelyabinsk','lt_vilnius','lv_riga'],
  transport_capacity: ['rsfsr_msk','rsfsr_len','ua_kiev','by_minsk','uz_tashkent','kz_almaty','ua_odessa','lt_klaipeda','lv_riga','ee_tallinn'],
  uranium: ['rsfsr_krasnoyarsk','rsfsr_chelyabinsk','kz_aktyubinsk','tj_leninabad','ua_donetsk','rsfsr_irkutsk','uz_fergana','kg_osh','am_yerevan','rsfsr_perm'],
  rubber: ['rsfsr_volgograd','rsfsr_yaroslavl','ua_kiev','by_gomel','rsfsr_perm','az_baku','uz_tashkent','rsfsr_msk','ua_kharkiv','lt_vilnius'],
  timber: ['rsfsr_irkutsk','rsfsr_krasnoyarsk','rsfsr_perm','rsfsr_vlad','by_gomel','rsfsr_nsk','rsfsr_tyumen','lt_vilnius','lv_riga','ee_tallinn'],
  sugar: ['ua_kiev','ua_odessa','rsfsr_krasnodar','rsfsr_stavropol','md_kishinev','by_gomel','uz_tashkent','az_baku','ge_tbilisi','rsfsr_rostov'],
  fish: ['rsfsr_vlad','ua_odessa','lt_klaipeda','lv_liepaja','ee_tallinn','ge_batumi','az_baku','kz_almaty','tm_ashgabat','rsfsr_len']
};
for (const [res, regions] of Object.entries(additions)) {
  for (const reg of regions) {
    const regex = new RegExp(`(${reg}:\\s*{[^}]*resources:\\s*\\[)(.*?)\\]`, "g");
    code = code.replace(regex, (match, prefix, resList) => {
      if (resList.includes(`"${res}"`)) return match;
      const comma = resList.trim().length > 0 && !resList.trim().endsWith(',') ? ', ' : '';
      return `${prefix}${resList}${comma}"${res}"]`;
    });
  }
}
fs.writeFileSync('src/constants.ts', code);
