/**
 * USCA Connect — Remplissage des dossiers d'admission officiels des post-cures
 *
 * Chaque clinique a son propre PDF (non « à champs »). Un gabarit décrit, page par page,
 * où écrire chaque réponse et quelles cases cocher (coordonnées en points PDF, origine
 * en haut à gauche, relevées sur le PDF vierge). Le remplissage se fait dans le
 * navigateur avec pdf-lib : aucune donnée patient ne quitte l'appareil.
 *
 * Utilisé par postcure/patient.html (volet patient) et postcure/medecin.html (volet médical).
 * Dépend de window.PDFLib (shared/vendor/pdf-lib.min.js, chargé à la demande).
 *
 * Types de champs :
 *   txt   : une ligne {p, x, y, w, v}         — y = haut du libellé imprimé sur la même ligne
 *   zone  : cadre    {p, x, y, w, h, v}       — texte replié dans le cadre
 *   lignes: lignes   {p, x, w, lignes:[...], v} — texte posé sur des lignes ____ (haut de chaque ligne)
 *   x     : case     {p, b:[x0,x1,top,bottom], si} — croix si si(d) est vrai
 *   img   : image    {p, x, y, w, h, v}       — signature (dataURL PNG/JPEG)
 * `qui` : 'p' (volet patient) ou 'm' (volet médical). v(d) / si(d) reçoivent d = {p:{…}, m:{…}, sig}.
 */
(function (root) {
  'use strict';

  // ── Petits utilitaires de données ──────────────────────────────────────────
  function s(v) { return v == null ? '' : String(v).trim(); }
  function fd(v) { // 'AAAA-MM-JJ' → 'JJ/MM/AAAA'
    v = s(v);
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    return m ? m[3] + '/' + m[2] + '/' + m[1] : v;
  }
  function joint(arr, sep) { return arr.map(s).filter(Boolean).join(sep || ' '); }
  function sub(d, nom) { // substance cochée dans le volet médical
    var l = (d.m && d.m.subs) || [];
    for (var i = 0; i < l.length; i++) if (l[i].sub === nom) return l[i];
    return null;
  }
  function a(d, nom) { return !!sub(d, nom); }
  function chg(d, nom, val) { var x = sub(d, nom); return !!x && x.chg === val; }
  function det(d, nom) { var x = sub(d, nom); return x ? s(x.det) : ''; }
  function has(list, v) { return Array.isArray(list) && list.indexOf(v) !== -1; }
  function autresSubs(d, connus) {
    return ((d.m && d.m.subs) || []).filter(function (x) { return connus.indexOf(x.sub) === -1; })
      .map(function (x) { return x.sub + (x.det ? ' (' + x.det + ')' : ''); }).join(', ');
  }
  function medecin(d) { return d.m && d.m.nom ? 'Dr ' + joint([d.m.prenom, d.m.nom]) : ''; }

  // ── Gabarits ───────────────────────────────────────────────────────────────
  var EPI_SUBS = ['Alcool', 'Tabac', 'Cannabis', 'Cocaïne', 'GHB/GBL', 'NPS / 3-MMC', 'Opiacés', 'BZD', 'Add. comportementales'];
  var EPI_LIGNES = [['Alcool', 467.7], ['Tabac', 492.6], ['Cannabis', 517.4], ['Cocaïne', 568.9], ['GHB/GBL', 593.7],
    ['NPS / 3-MMC', 625.3], ['Opiacés', 656.9], ['BZD', 681.7], ['Add. comportementales', 707.9]];

  var G = {
    epinettes: {
      nom: 'Clinique des Épinettes',
      fichier: '/postcure/formulaires/epinettes.pdf',
      pages: 9,
      champs: [
        // Page 1 — demandeur (médecin)
        { qui: 'm', t: 'x', p: 1, b: [258.4, 269.5, 164.4, 175.5], si: function (d) { return d.m.mode === 'HC'; } },
        { qui: 'm', t: 'x', p: 1, b: [483.6, 493.1, 165.2, 176.2], si: function (d) { return d.m.mode === 'HDJ'; } },
        { qui: 'm', t: 'txt', p: 1, x: 70, y: 217, w: 228, v: function (d) { return d.m.nom; } },
        { qui: 'm', t: 'txt', p: 1, x: 352, y: 217, w: 205, v: function (d) { return d.m.prenom; } },
        { qui: 'm', t: 'txt', p: 1, x: 97, y: 238, w: 200, v: function (d) { return d.m.spe ? 'Médecin ' + d.m.spe.toLowerCase() : ''; } },
        { qui: 'm', t: 'txt', p: 1, x: 385, y: 238, w: 172, v: function (d) { return d.m.etab; } },
        { qui: 'm', t: 'txt', p: 1, x: 67, y: 259, w: 230, v: function (d) { return d.m.tel; } },
        { qui: 'm', t: 'txt', p: 1, x: 345, y: 259, w: 212, v: function (d) { return d.m.email; } },
        { qui: 'm', t: 'txt', p: 1, x: 155, y: 302, w: 143, v: function (d) { return d.m.date; } },
        { qui: 'm', t: 'txt', p: 1, x: 445, y: 302, w: 112, v: function (d) { return fd(d.m.date_adm); } },
        // Page 1 — patient
        { qui: 'p', t: 'txt', p: 1, x: 144, y: 364, w: 160, v: function (d) { return d.p.njf || d.p.nom; } },
        { qui: 'p', t: 'txt', p: 1, x: 377, y: 364, w: 180, v: function (d) { return d.p.nom; } },
        { qui: 'p', t: 'txt', p: 1, x: 160, y: 393, w: 145, v: function (d) { return d.p.prenom; } },
        { qui: 'p', t: 'txt', p: 1, x: 392, y: 393, w: 165, v: function (d) { return d.p.prenom; } },
        { qui: 'p', t: 'txt', p: 1, x: 179, y: 420, w: 200, v: function (d) { return joint([fd(d.p.ddn), d.p.lieu ? 'à ' + d.p.lieu : '']); } },
        { qui: 'p', t: 'txt', p: 1, x: 105, y: 448, w: 197, v: function (d) { return d.p.tel; } },
        { qui: 'p', t: 'txt', p: 1, x: 352, y: 448, w: 205, v: function (d) { return d.p.email; } },
        { qui: 'p', t: 'txt', p: 1, x: 93, y: 475, w: 212, v: function (d) { return d.p.adresse; } },
        { qui: 'p', t: 'txt', p: 1, x: 331, y: 475, w: 78, v: function (d) { return d.p.cp; } },
        { qui: 'p', t: 'txt', p: 1, x: 443, y: 475, w: 114, v: function (d) { return d.p.ville; } },
        // Page 2 — objectifs (colonne selon le mode) et situation addictologique
        { qui: 'm', t: 'zone', p: 2, x: 113, y: 180, w: 214, h: 152, titre: 'Objectifs du séjour', v: function (d) { return d.m.mode !== 'HDJ' ? d.m.obj : ''; } },
        { qui: 'm', t: 'zone', p: 2, x: 338, y: 180, w: 224, h: 180, titre: 'Objectifs du séjour', v: function (d) { return d.m.mode === 'HDJ' ? d.m.obj : ''; } },
        { qui: 'm', t: 'zone', p: 2, x: 160, y: 735, w: 243, h: 12, size: 7.5, titre: 'Autres substances', v: function (d) { return autresSubs(d, EPI_SUBS); } }
      ].concat(EPI_LIGNES.reduce(function (acc, l) {
        var nom = l[0], top = l[1];
        acc.push({ qui: 'm', t: 'txt', p: 2, x: 160, y: top, w: 243, size: 8, titre: 'Problématique — ' + nom, v: function (d) { return det(d, nom); } });
        acc.push({ qui: 'm', t: 'x', p: 2, b: [437.9, 447.4, top, top + 11], si: function (d) { return chg(d, nom, 'Oui'); } });
        acc.push({ qui: 'm', t: 'x', p: 2, b: [514.3, 523.8, top, top + 11], si: function (d) { return chg(d, nom, 'Non'); } });
        return acc;
      }, [])).concat([
        { qui: 'm', t: 'x', p: 2, b: [148.9, 159.3, 754.5, 766.5], si: function (d) { return false; } },
        // Page 3 — antécédents (4 lignes chacun)
        { qui: 'm', t: 'lignes', p: 3, x: 37, w: 520, lignes: [173, 193, 213, 233], titre: 'Antécédents addictologiques', v: function (d) { return d.m.atcd_a; } },
        { qui: 'm', t: 'lignes', p: 3, x: 37, w: 520, lignes: [301, 321, 341, 361], titre: 'Antécédents somatiques', v: function (d) { return d.m.atcd_s; } },
        { qui: 'm', t: 'lignes', p: 3, x: 37, w: 520, lignes: [427, 447, 467, 487], titre: 'Antécédents psychiatriques', v: function (d) { return d.m.atcd_p; } },
        { qui: 'm', t: 'lignes', p: 3, x: 37, w: 520, lignes: [755, 775], titre: 'Autres (allergies)', v: function (d) { return d.m.allergies ? 'Allergies : ' + d.m.allergies : ''; } },
        // Page 4 — traitements en cours (6 lignes)
        { qui: 'm', t: 'lignes', p: 4, x: 37, w: 520, lignes: [157, 177, 197, 217, 237, 258], titre: 'Traitements en cours', v: function (d) { return d.m.ttt; } },
        // Page 5 — correspondants, personne à prévenir
        { qui: 'm', t: 'txt', p: 5, x: 117, y: 157, w: 350, v: function (d) { return d.m.spe === 'Addictologue' ? joint([medecin(d), d.m.etab, d.m.tel], ' — ') : ''; } },
        { qui: 'm', t: 'txt', p: 5, x: 98, y: 176, w: 367, v: function (d) { return d.m.spe === 'Psychiatre' ? joint([medecin(d), d.m.etab, d.m.tel], ' — ') : ''; } },
        { qui: 'm', t: 'txt', p: 5, x: 134, y: 214, w: 339, v: function (d) { return joint([d.m.mt_nom, d.m.mt_tel], ' — '); } },
        { qui: 'p', t: 'txt', p: 5, x: 122, y: 329, w: 350, v: function (d) { return joint([d.p.pp_prenom, d.p.pp_nom]); } },
        { qui: 'p', t: 'txt', p: 5, x: 121, y: 346, w: 350, v: function (d) { return d.p.pp_lien; } },
        { qui: 'p', t: 'txt', p: 5, x: 155, y: 364, w: 323, v: function (d) { return d.p.pp_tel; } },
        // Page 6 — couverture sociale, mutuelle, situation sociale, logement, protection
        { qui: 'p', t: 'txt', p: 6, x: 211, y: 152, w: 136, v: function (d) { return d.p.ss; } },
        { qui: 'p', t: 'x', p: 6, b: [434.0, 443.5, 152.9, 164.0], si: function (d) { return d.p.ald === 'Oui'; } },
        { qui: 'p', t: 'x', p: 6, b: [472.5, 482.0, 152.9, 164.0], si: function (d) { return d.p.ald === 'Non'; } },
        { qui: 'p', t: 'x', p: 6, b: [535.9, 547.0, 152.2, 163.2], si: function (d) { return d.p.ald === 'En cours'; } },
        { qui: 'p', t: 'txt', p: 6, x: 237, y: 173, w: 241, v: function (d) { return d.p.caisse; } },
        { qui: 'p', t: 'x', p: 6, b: [90.6, 100.1, 229.7, 240.8], si: function (d) { return d.p.mut_type === 'Mutuelle'; } },
        { qui: 'p', t: 'x', p: 6, b: [67.0, 76.5, 254.8, 265.9], si: function (d) { return d.p.mut_type === 'CSS'; } },
        { qui: 'p', t: 'x', p: 6, b: [86.4, 97.5, 277.2, 288.3], si: function (d) { return d.p.mut_type === 'Aucune'; } },
        { qui: 'p', t: 'txt', p: 6, x: 227, y: 227, w: 330, v: function (d) { return d.p.mut_nom; } },
        { qui: 'p', t: 'txt', p: 6, x: 197, y: 247, w: 313, v: function (d) { return d.p.mut_num; } },
        { qui: 'p', t: 'x', p: 6, b: [172.7, 182.2, 361.0, 372.1], si: function (d) { return d.p.fam === 'Célibataire'; } },
        { qui: 'p', t: 'x', p: 6, b: [248.0, 257.5, 361.0, 372.1], si: function (d) { return d.p.fam === 'Marié(e)' || d.p.fam === 'Pacsé(e)'; } },
        { qui: 'p', t: 'x', p: 6, b: [318.4, 327.9, 361.0, 372.1], si: function (d) { return d.p.fam === 'Divorcé(e)'; } },
        { qui: 'p', t: 'x', p: 6, b: [459.7, 469.2, 361.0, 372.1], si: function (d) { return d.p.fam === 'Veuf(ve)'; } },
        { qui: 'p', t: 'x', p: 6, b: [186.5, 196.0, 400.9, 411.9], si: function (d) { return d.p.emploi === 'En activité'; } },
        { qui: 'p', t: 'x', p: 6, b: [320.6, 331.6, 399.6, 410.7], si: function (d) { return d.p.emploi === "Demandeur d'emploi"; } },
        { qui: 'p', t: 'x', p: 6, b: [402.6, 413.6, 399.6, 410.7], si: function (d) { return has(d.p.ress, 'RSA') && !d.p.emploi; } },
        { qui: 'p', t: 'x', p: 6, b: [517.4, 526.9, 400.9, 411.9], si: function (d) { return d.p.emploi === 'Arrêt'; } },
        { qui: 'p', t: 'x', p: 6, b: [168.6, 178.1, 447.8, 458.9], si: function (d) { return has(d.p.ress, 'Salaire'); } },
        { qui: 'p', t: 'x', p: 6, b: [240.3, 249.8, 447.8, 458.9], si: function (d) { return d.p.emploi === 'Retraité'; } },
        { qui: 'p', t: 'x', p: 6, b: [311.5, 322.5, 453.9, 464.9], si: function (d) { return has(d.p.ress, 'Pôle Emploi'); } },
        { qui: 'p', t: 'x', p: 6, b: [385.0, 394.5, 447.8, 458.9], si: function (d) { return has(d.p.ress, 'RSA'); } },
        { qui: 'p', t: 'x', p: 6, b: [456.2, 467.3, 446.6, 457.6], si: function (d) { return has(d.p.ress, 'AAH'); } },
        { qui: 'p', t: 'x', p: 6, b: [534.1, 545.2, 453.9, 464.9], si: function (d) { return has(d.p.ress, 'Sans'); } },
        { qui: 'p', t: 'txt', p: 6, x: 152, y: 482, w: 156, v: function (d) { return d.p.enfants; } },
        { qui: 'p', t: 'txt', p: 6, x: 469, y: 482, w: 90, v: function (d) { return d.p.charge; } },
        { qui: 'p', t: 'x', p: 6, b: [114.0, 123.5, 558.6, 569.6], si: function (d) { return d.p.log === 'Propriétaire'; } },
        { qui: 'p', t: 'x', p: 6, b: [209.7, 219.2, 558.6, 569.6], si: function (d) { return d.p.log === 'Locataire'; } },
        { qui: 'p', t: 'x', p: 6, b: [302.9, 312.5, 558.6, 569.6], si: function (d) { return d.p.log === 'Foyer'; } },
        { qui: 'p', t: 'x', p: 6, b: [427.2, 436.7, 558.6, 569.6], si: function (d) { return d.p.log === 'SDF'; } },
        { qui: 'p', t: 'txt', p: 6, x: 366, y: 575, w: 190, v: function (d) { return d.p.log === 'Hébergé' ? 'Oui' : ''; } },
        { qui: 'p', t: 'x', p: 6, b: [119.4, 128.9, 659.3, 670.3], si: function (d) { return d.p.prot === 'Tutelle'; } },
        { qui: 'p', t: 'x', p: 6, b: [256.5, 266.0, 659.3, 670.3], si: function (d) { return d.p.prot === 'Curatelle'; } },
        // Page 7 — engagement financier ; page 8 — engagement thérapeutique
        { qui: 'p', t: 'txt', p: 7, x: 132, y: 657, w: 274, v: function (d) { return joint([d.p.prenom, d.p.nom]); } },
        { qui: 'p', t: 'txt', p: 7, x: 75, y: 727, w: 134, v: function (d) { return d.p.date; } },
        { qui: 'p', t: 'img', p: 7, x: 310, y: 712, w: 110, h: 34, v: function (d) { return d.sig; } },
        { qui: 'p', t: 'txt', p: 8, x: 136, y: 657, w: 286, v: function (d) { return joint([d.p.prenom, d.p.nom]); } },
        { qui: 'p', t: 'txt', p: 8, x: 122, y: 688, w: 200, v: function (d) { return d.p.date; } },
        { qui: 'p', t: 'img', p: 8, x: 122, y: 708, w: 120, h: 38, v: function (d) { return d.sig; } }
      ])
    },

    concorde: {
      nom: 'Clinique La Concorde',
      fichier: '/postcure/formulaires/concorde.pdf',
      pages: 6,
      champs: [
        // Page 1 — patient, médecin traitant, motif
        { qui: 'p', t: 'txt', p: 1, x: 112, y: 272, w: 425, v: function (d) { return d.p.nom; } },
        { qui: 'p', t: 'txt', p: 1, x: 126, y: 299, w: 411, v: function (d) { return d.p.prenom; } },
        { qui: 'p', t: 'txt', p: 1, x: 180, y: 326, w: 357, v: function (d) { return fd(d.p.ddn); } },
        { qui: 'p', t: 'txt', p: 1, x: 128, y: 352, w: 409, v: function (d) { return joint([d.p.adresse, joint([d.p.cp, d.p.ville])], ', '); } },
        { qui: 'p', t: 'txt', p: 1, x: 140, y: 379, w: 397, v: function (d) { return d.p.tel; } },
        { qui: 'm', t: 'txt', p: 1, x: 112, y: 440, w: 425, v: function (d) { return d.m.mt_nom; } },
        { qui: 'm', t: 'txt', p: 1, x: 139, y: 493, w: 398, v: function (d) { return d.m.mt_tel; } },
        { qui: 'm', t: 'zone', p: 1, x: 77, y: 543, w: 460, h: 75, titre: 'Motif de demande en SMR', v: function (d) {
          return joint([d.m.obj, (d.m.th || []).length ? 'Indications : ' + d.m.th.join(', ') : ''], '\n');
        } },
        // Page 2 — couverture sociale, activité, antécédents médicaux
        { qui: 'p', t: 'x', p: 2, b: [105.2, 113.5, 247.2, 261.2], si: function (d) { return !!d.p.ss || d.p.caisse === 'CPAM' || d.p.caisse === 'MSA'; } },
        { qui: 'p', t: 'x', p: 2, b: [251.4, 259.7, 247.2, 261.2], si: function (d) { return d.p.mut_type === 'CSS'; } },
        { qui: 'p', t: 'x', p: 2, b: [381.0, 389.4, 264.5, 278.4], si: function (d) { return d.p.mut_type === 'Mutuelle'; } },
        { qui: 'p', t: 'zone', p: 2, x: 383, y: 290, w: 156, h: 24, size: 7.5, titre: 'Coordonnées de la mutuelle', v: function (d) {
          return joint([d.p.mut_nom, d.p.mut_num ? 'n° ' + d.p.mut_num : ''], ' — ');
        } },
        { qui: 'p', t: 'x', p: 2, b: [105.2, 111.3, 337.9, 349.0], si: function (d) { return d.p.emploi === 'En activité'; } },
        { qui: 'p', t: 'x', p: 2, b: [257.1, 263.3, 337.9, 349.0], si: function (d) { return !!d.p.emploi && d.p.emploi !== 'En activité'; } },
        { qui: 'm', t: 'zone', p: 2, x: 77, y: 512, w: 460, h: 104, titre: 'Antécédents médicaux', v: function (d) { return d.m.atcd_s; } },
        // Page 3 — antécédents psychiatriques, allergies, addictologie
        { qui: 'm', t: 'x', p: 3, b: [98.9, 107.3, 233.7, 247.6], si: function (d) { return has(d.m.th, 'Tr. personnalité'); } },
        { qui: 'm', t: 'x', p: 3, b: [369.0, 377.4, 233.7, 247.6], si: function (d) { return has(d.m.th, 'Psychose'); } },
        { qui: 'm', t: 'x', p: 3, b: [98.9, 107.3, 250.3, 264.2], si: function (d) { return has(d.m.th, 'Épisode Dépressif'); } },
        { qui: 'm', t: 'x', p: 3, b: [369.0, 377.4, 250.3, 264.2], si: function (d) { return d.m.tc === 'Oui'; } },
        { qui: 'm', t: 'zone', p: 3, x: 77, y: 495, w: 460, h: 38, titre: 'Allergies', v: function (d) { return d.m.allergies; } },
        { qui: 'm', t: 'x', p: 3, b: [98.9, 107.3, 567.4, 581.3], si: function (d) { return a(d, 'Alcool'); } },
        { qui: 'm', t: 'x', p: 3, b: [243.2, 251.6, 567.4, 581.3], si: function (d) { return a(d, 'Tabac'); } },
        { qui: 'm', t: 'x', p: 3, b: [369.5, 377.9, 566.8, 580.7], si: function (d) { return a(d, 'Cannabis'); } },
        { qui: 'm', t: 'x', p: 3, b: [98.9, 107.3, 583.3, 597.2], si: function (d) { return a(d, 'Opiacés'); } },
        { qui: 'm', t: 'x', p: 3, b: [243.2, 251.6, 583.3, 597.2], si: function (d) { return a(d, 'Cocaïne'); } },
        { qui: 'm', t: 'x', p: 3, b: [99.6, 108.0, 599.2, 613.1], si: function (d) { return !!autresSubs(d, ['Alcool', 'Tabac', 'Cannabis', 'Opiacés', 'Cocaïne']); } },
        { qui: 'm', t: 'zone', p: 3, x: 150, y: 600, w: 387, h: 36, size: 7.5, titre: 'Antécédents en addictologie', v: function (d) {
          return joint([autresSubs(d, ['Alcool', 'Tabac', 'Cannabis', 'Opiacés', 'Cocaïne']), d.m.atcd_a], ' — ');
        } },
        // Page 4 — produits consommés actuellement
        { qui: 'm', t: 'x', p: 4, b: [104.5, 112.9, 243.8, 257.7], si: function (d) { return a(d, 'Alcool'); } },
        { qui: 'm', t: 'x', p: 4, b: [104.5, 112.9, 259.1, 273.1], si: function (d) { return a(d, 'Tabac'); } },
        { qui: 'm', t: 'x', p: 4, b: [104.5, 112.9, 274.5, 288.5], si: function (d) { return a(d, 'Cannabis'); } },
        { qui: 'm', t: 'x', p: 4, b: [104.5, 112.9, 290.1, 304.1], si: function (d) { return a(d, 'Opiacés'); } },
        { qui: 'm', t: 'x', p: 4, b: [104.5, 112.9, 305.5, 319.4], si: function (d) { return a(d, 'Cocaïne'); } },
        { qui: 'm', t: 'x', p: 4, b: [104.5, 112.9, 321.3, 335.3], si: function (d) { return a(d, 'BZD'); } },
        { qui: 'm', t: 'x', p: 4, b: [104.5, 112.9, 337.4, 351.4], si: function (d) { return !!autresSubs(d, ['Alcool', 'Tabac', 'Cannabis', 'Opiacés', 'Cocaïne', 'BZD']); } },
        { qui: 'm', t: 'txt', p: 4, x: 154, y: 339, w: 148, size: 7.5, v: function (d) { return autresSubs(d, ['Alcool', 'Tabac', 'Cannabis', 'Opiacés', 'Cocaïne', 'BZD']); } },
        { qui: 'm', t: 'x', p: 4, b: [387.3, 395.7, 337.9, 351.8], si: function (d) { return false; } },
        // Page 5 — traitements, protection
        { qui: 'm', t: 'zone', p: 5, x: 77, y: 335, w: 460, h: 108, titre: 'Traitements en cours', v: function (d) { return d.m.ttt; } },
        { qui: 'p', t: 'x', p: 5, b: [243.2, 251.6, 611.9, 625.8], si: function (d) { return d.p.prot === 'Aucune'; } },
        { qui: 'p', t: 'x', p: 5, b: [81.1, 89.5, 660.4, 674.3], si: function (d) { return d.p.prot === 'Tutelle'; } },
        { qui: 'p', t: 'x', p: 5, b: [243.2, 251.6, 660.4, 674.3], si: function (d) { return d.p.prot === 'Aucune' || d.p.prot === 'Curatelle'; } }
      ]
    }
  };

  // ── Moteur de remplissage ──────────────────────────────────────────────────
  var SIZE = 9, ENCRE = null;

  // Helvetica (WinAnsi) ne sait pas écrire tous les caractères : on remplace ceux qu'il refuse.
  function propre(font, t) {
    t = s(t).replace(/\r/g, '').replace(/\t/g, ' ');
    var out = '';
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (c === '\n') { out += c; continue; }
      try { font.encodeText(c); out += c; } catch (e) { out += c === '\u2009' || c === '\u202f' ? ' ' : '?'; }
    }
    return out;
  }

  function replier(font, size, texte, w) { // coupe le texte en lignes de largeur w
    var lignes = [];
    texte.split('\n').forEach(function (para) {
      var mots = para.split(/ +/), cur = '';
      mots.forEach(function (m) {
        var essai = cur ? cur + ' ' + m : m;
        if (font.widthOfTextAtSize(essai, size) <= w) { cur = essai; return; }
        if (cur) lignes.push(cur);
        while (font.widthOfTextAtSize(m, size) > w && m.length > 1) { // mot plus long que la ligne
          var k = m.length;
          while (k > 1 && font.widthOfTextAtSize(m.slice(0, k), size) > w) k--;
          lignes.push(m.slice(0, k)); m = m.slice(k);
        }
        cur = m;
      });
      lignes.push(cur);
    });
    while (lignes.length && !lignes[lignes.length - 1]) lignes.pop();
    return lignes;
  }

  function croix(page, H, b) {
    var cx = (b[0] + b[1]) / 2, cy = H - (b[2] + (b[3] - b[2]) * 0.55), r = (b[1] - b[0]) * 0.32;
    var o = { thickness: 1.3, color: ENCRE };
    page.drawLine(Object.assign({ start: { x: cx - r, y: cy - r }, end: { x: cx + r, y: cy + r } }, o));
    page.drawLine(Object.assign({ start: { x: cx - r, y: cy + r }, end: { x: cx + r, y: cy - r } }, o));
  }

  function dataUrlBytes(u) {
    var b64 = u.split(',')[1] || '';
    var bin = (typeof atob === 'function') ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    var a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }

  /**
   * Remplit le dossier d'une clinique.
   * @param key      clé de la structure (POSTCURE_STRUCTS)
   * @param d        {p:{…volet patient}, m:{…volet médical}, sig: dataURL|null}
   * @param opts     {base: Uint8Array|ArrayBuffer (PDF déjà rempli par l'autre volet), qui: ['p','m']}
   * @returns Promise<Uint8Array>
   */
  async function remplir(key, d, opts) {
    var PDFLib = root.PDFLib;
    if (!PDFLib) throw new Error('pdf-lib non chargé');
    var g = G[key];
    if (!g) throw new Error('Pas de gabarit pour cette structure');
    opts = opts || {};
    d = { p: d.p || {}, m: d.m || {}, sig: d.sig || null };
    var qui = opts.qui || ['p', 'm'];
    ENCRE = PDFLib.rgb(0.05, 0.12, 0.45);

    var bytes = opts.base;
    if (!bytes) {
      var resp = await fetch(g.fichier);
      if (!resp.ok) throw new Error('Formulaire introuvable (' + resp.status + ')');
      bytes = await resp.arrayBuffer();
    }
    var doc = await PDFLib.PDFDocument.load(bytes);
    if (doc.getPageCount() < g.pages) throw new Error('Ce PDF ne correspond pas au formulaire ' + g.nom);
    var font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var pages = doc.getPages();
    var suites = []; // textes trop longs pour leur cadre → page annexe

    for (var i = 0; i < g.champs.length; i++) {
      var c = g.champs[i];
      if (qui.indexOf(c.qui) === -1) continue;
      var page = pages[c.p - 1], H = page.getHeight(), size = c.size || SIZE;
      try {
        if (c.t === 'x') { if (c.si(d)) croix(page, H, c.b); continue; }
        var val = c.v(d);
        if (!val) continue;
        if (c.t === 'img') {
          var img = /^data:image\/png/.test(val) ? await doc.embedPng(dataUrlBytes(val)) : await doc.embedJpg(dataUrlBytes(val));
          var k = Math.min(c.w / img.width, c.h / img.height);
          page.drawImage(img, { x: c.x, y: H - c.y - img.height * k, width: img.width * k, height: img.height * k });
          continue;
        }
        var t = propre(font, val);
        if (c.t === 'txt') {
          t = t.replace(/\n+/g, ' — ');
          while (size > 6 && font.widthOfTextAtSize(t, size) > c.w) size -= 0.5;
          if (font.widthOfTextAtSize(t, size) > c.w) {
            suites.push({ titre: c.titre || 'Suite', texte: t });
            while (t.length > 1 && font.widthOfTextAtSize(t + '…(*)', size) > c.w) t = t.slice(0, -1);
            t += '…(*)';
          }
          page.drawText(t, { x: c.x, y: H - (c.y + 8.5), size: size, font: font, color: ENCRE });
        } else if (c.t === 'zone' || c.t === 'lignes') {
          var lh = c.t === 'lignes' ? 0 : size * 1.25;
          var max = c.t === 'lignes' ? c.lignes.length : Math.max(1, Math.floor(c.h / lh));
          var l = replier(font, size, t, c.w);
          if (l.length > max) {
            suites.push({ titre: c.titre || 'Suite', texte: t });
            l = l.slice(0, max);
            var der = l[max - 1];
            while (der.length > 1 && font.widthOfTextAtSize(der + ' …(*)', size) > c.w) der = der.slice(0, -1);
            l[max - 1] = der + ' …(*)';
          }
          l.forEach(function (ligne, n) {
            var y = c.t === 'lignes' ? H - (c.lignes[n] + 8) : H - (c.y + size + n * lh);
            page.drawText(ligne, { x: c.x + (c.t === 'zone' ? 2 : 0), y: y, size: size, font: font, color: ENCRE });
          });
        }
      } catch (e) {
        console.warn('[postcure-pdf] champ ignoré', key, i, e);
      }
    }

    if (suites.length) { // page annexe pour les textes coupés
      var pa = doc.addPage([595.28, 841.89]), y = 800;
      var bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
      pa.drawText(propre(bold, 'Annexe — ' + g.nom + ' : suite des réponses (*)'), { x: 40, y: y, size: 12, font: bold, color: ENCRE });
      y -= 26;
      for (var j = 0; j < suites.length; j++) {
        if (y < 80) { pa = doc.addPage([595.28, 841.89]); y = 800; }
        pa.drawText(propre(bold, suites[j].titre), { x: 40, y: y, size: 10, font: bold, color: ENCRE }); y -= 15;
        var ls = replier(font, 9.5, suites[j].texte, 515);
        for (var n = 0; n < ls.length; n++) {
          if (y < 50) { pa = doc.addPage([595.28, 841.89]); y = 800; }
          pa.drawText(ls[n], { x: 40, y: y, size: 9.5, font: font, color: ENCRE }); y -= 12.5;
        }
        y -= 10;
      }
    }
    return await doc.save();
  }

  // Charge pdf-lib à la demande (fichier servi en local, pas de CDN tiers).
  var _chargement = null;
  function charger() {
    if (root.PDFLib) return Promise.resolve();
    if (_chargement) return _chargement;
    _chargement = new Promise(function (ok, ko) {
      var sc = document.createElement('script');
      sc.src = '/shared/vendor/pdf-lib.min.js';
      sc.onload = function () { ok(); };
      sc.onerror = function () { _chargement = null; ko(new Error('Chargement de pdf-lib impossible (hors ligne ?)')); };
      document.head.appendChild(sc);
    });
    return _chargement;
  }

  root.POSTCURE_GABARITS = G;
  root.PostcurePDF = {
    aGabarit: function (key) { return !!G[key]; },
    nom: function (key) { return G[key] ? G[key].nom : ''; },
    charger: charger,
    remplir: remplir
  };
})(typeof window !== 'undefined' ? window : globalThis);
