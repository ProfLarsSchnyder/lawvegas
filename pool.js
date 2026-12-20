/* Erst Frage, dann Anwendungsvariante. Spalte 3 ist die Lösung, 4 und 5 sind Alternativen. */
const units=['Regeln und Rechtsordnung','Rechtsgebiete und Grundsätze','Personen im Recht','Handlungsfähigkeit'];
const titles=['Blackjack','Bingo','Poker','Roulette','Slots','Rubbellose','Würfelspiel','Glücksrad'];
const topics=['Moral, Sitte und Recht','Normen und Staatsebenen','Privates und öffentliches Recht','Rechtsgrundsätze','Rechtssubjekte und Objekte','Rechtsfähigkeit','Urteilsfähigkeit und Volljährigkeit','Rechtsfälle zum ZGB'];
const material=[
`Welche Norm beruht primär auf dem eigenen Gewissen?|Liv spendet anonym aus innerer Überzeugung. Welche Norm motiviert sie am ehesten?|Moral|Sitte|Recht|Bei der Moral entscheidet die eigene Vorstellung davon, was gut oder falsch ist.
Worauf beruht die Erwartung, Gäste an der Tür zu begrüssen?|Beim Anstossen schaut die Runde einander gewohnheitsmässig in die Augen. Was prägt dieses Verhalten?|Sitte|Recht|Verordnung|Sitten entstehen durch gesellschaftliche Erwartungen und Gewohnheiten.
Welche Norm kann der Staat verbindlich durchsetzen?|Ein Autofahrer muss wegen zu hoher Geschwindigkeit eine Busse zahlen. Welche Norm wird durchgesetzt?|Recht|Moral|Höflichkeit|Eine staatlich durchsetzbare Regel ist eine Rechtsnorm.
Was ist eine typische Folge eines reinen Sittenverstosses?|Im Bus drängelt jemand ohne Rechtsverstoss vor. Welche Reaktion passt am ehesten?|Soziale Missbilligung|Amtliche Busse|Gerichtliche Verurteilung|Andere können auf unhöfliches Verhalten mit Kritik oder Ablehnung reagieren.
Was ist eine typische innere Reaktion auf einen moralischen Konflikt?|Niemand weiss, dass Ben sein privates Versprechen gebrochen hat. Was deutet auf einen Gewissenskonflikt hin?|Ein schlechtes Gewissen|Eine amtliche Verfügung|Ein Urteil|Die innere Bewertung kann auch ohne äusseren Druck wirksam sein.
Welche Funktion hat eine verbindliche Vortrittsregel?|Warum genügt am Fussgängerstreifen die individuelle Vorstellung von Höflichkeit oft nicht?|Sie schafft verlässliche Erwartungen|Sie verhindert jeden Unfall|Sie ersetzt jede Moral|Gemeinsame Regeln erleichtern es, das Verhalten anderer einzuschätzen.
Kann eine Handlung gleichzeitig rechtlich und moralisch relevant sein?|Jemand stiehlt Geld. Kann das sowohl gegen ein Gesetz als auch gegen die eigene Moral verstossen?|Ja, die Bereiche können sich überschneiden|Nein, nur ein Bereich ist möglich|Nur bei einer Busse|Dasselbe Verhalten kann nach verschiedenen Massstäben bewertet werden.
Welche Aussage trifft auf eine blosse Gewohnheit zu?|Alle im Verein tragen am Spieltag Blau, ohne eine entsprechende Pflicht. Was gilt allein deswegen?|Sie ist nicht automatisch eine Rechtsnorm|Sie gilt als Bundesgesetz|Sie ist staatlich durchsetzbar|Verbreitung allein macht aus einer Gewohnheit noch kein verbindliches Recht.
Was unterscheidet Recht von einer reinen Benimmregel?|Ein Restaurantgast verweigert die Bezahlung. Was unterscheidet die Zahlungspflicht vom erwarteten Trinkgeld?|Der Anspruch ist rechtlich durchsetzbar|Die Regel wird von allen gutgeheissen|Die Regel ist immer schriftlich vereinbart|Rechtliche Ansprüche können mit staatlicher Hilfe durchgesetzt werden.
Wie lassen sich widerstreitende Ansprüche verbindlich klären?|Zwei Nachbarn streiten über den Verlauf einer Grundstücksgrenze. Was ermöglicht die Rechtsordnung?|Ein geregeltes Verfahren|Automatischen Vorrang des Älteren|Eine Entscheidung durch Beliebtheit|Verfahren bieten einen geregelten Weg zur Konfliktlösung.`,
`Was steht in der vereinfachten Normenhierarchie des Bundes ganz oben?|Wo sind die wichtigsten Grundrechte der Schweiz auf Bundesebene verankert?|Verfassung|Verordnung|Gemeinde|Die Bundesverfassung regelt Grundrechte und den Aufbau des Staates.
Was steht in der Normenhierarchie zwischen Verfassung und Verordnung?|Das Parlament erlässt zentrale Regeln im formellen Gesetzgebungsverfahren. Welche Erlassform liegt vor?|Gesetz|Verordnung|Sitte|Das formelle Gesetz konkretisiert die Verfassung und schafft Grundlagen für Ausführungsregeln.
Welche Erlassform regelt häufig Einzelheiten zum Vollzug eines Gesetzes?|Der Bundesrat erlässt gestützt auf ein Gesetz Detailvorschriften. Welche Erlassform passt?|Verordnung|Verfassung|Kanton|Eine Verordnung konkretisiert oft den Vollzug eines Gesetzes.
Welche Staatsebene umfasst die gesamte Schweiz?|Das Parlament in Bern beschliesst ein schweizweit geltendes Bundesgesetz. Welche Staatsebene handelt?|Bund|Kanton|Gemeinde|Der Bund regelt die Aufgaben, für die er nach der Bundesverfassung zuständig ist.
Welche Staatsebene liegt zwischen Bund und Gemeinde?|Der Landrat von Basel-Landschaft verabschiedet ein Bildungsgesetz. Welche Ebene handelt?|Kanton|Gemeinde|Bund|Basel-Landschaft ist einer der Schweizer Kantone.
Auf welcher Staatsebene liegt eine kommunale Regelung?|Die Gemeindeversammlung von Münchenstein beschliesst ein Reglement. Welche Ebene ist gemeint?|Gemeinde|Kanton|Bund|Kommunal bezeichnet die Gemeindeebene.
Wie heisst die Aufteilung staatlicher Aufgaben auf Bund und Gliedstaaten?|Die Kantone haben eigene Verfassungen und Parlamente. Welches Staatsprinzip zeigt sich hier?|Föderalismus|Gewaltenteilung|Gewohnheitsrecht|Der Föderalismus verteilt Kompetenzen auf verschiedene staatliche Ebenen.
Wie nennt man die Rangordnung verschiedener Erlassformen?|Ein Schüler ordnet Verfassung, Gesetz und Verordnung nach ihrem Rang. Was stellt er dar?|Normenhierarchie|Föderalismus|Beweislast|Die Normenhierarchie bezeichnet die Rangfolge der Rechtsnormen.
Welches Prinzip trennt Gesetzgebung, Vollzug und Rechtsprechung?|Parlament, Regierung und Gerichte nehmen verschiedene Funktionen wahr. Welches Prinzip erkennen Sie?|Gewaltenteilung|Verordnung|Föderalismus|Die staatlichen Funktionen werden auf unterschiedliche Organe verteilt.
Wie nennt man eine gefestigte Praxis, die als rechtlich verbindlich anerkannt wird?|Bei einer Gesetzeslücke prüft das Gericht eine langjährige Übung, die als Recht gilt. Was sucht es?|Gewohnheitsrecht|Moral|Gemeinde|Art. 1 Abs. 2 ZGB nennt das Gewohnheitsrecht bei einer Gesetzeslücke.`,
`Welchem Rechtsgebiet ist ein Kauf zwischen Privatpersonen zuzuordnen?|Eine Kollegin verlangt den vereinbarten Preis für ihr gebrauchtes Velo. Welches Rechtsgebiet betrifft das?|Privatrecht|Öffentliches Recht|Strafrecht|Die beiden Vertragsparteien begegnen sich als rechtlich Gleichgeordnete.
Wie ordnen Sie eine hoheitliche Steuerveranlagung ein?|Der Kanton fordert eine geschuldete Steuer per Verfügung. Welches Recht regelt das Verhältnis?|Öffentliches Recht|Privatrecht|Vereinsrecht|Der Staat tritt mit hoheitlicher Entscheidungsbefugnis auf.
Wie ordnen Sie einen privatrechtlichen Kauf durch eine Gemeinde ein?|Die Gemeinde bestellt Bürostühle bei einem Händler. Es geht nur um den Kaufvertrag nach der Vergabe. Welches Recht gilt dafür?|Privatrecht|Strafrecht|Steuerrecht|Auch eine Gemeinde kann als gleichgeordnete Vertragspartnerin auftreten.
Welche Art von Recht lässt abweichende Vereinbarungen zu?|«Sofern die Parteien nichts anderes vereinbaren» steht im Gesetz. Was signalisiert das?|Dispositives Recht|Zwingendes Recht|Verfassungsrecht|Die gesetzliche Regel ergänzt den Vertrag, wenn die Parteien nichts anderes regeln.
Von welcher Art von Vorschrift darf man vertraglich überhaupt nicht abweichen?|Eine Norm verbietet ausdrücklich jede abweichende Vereinbarung. Wie ordnen Sie sie ein?|Absolut zwingendes Recht|Dispositives Recht|Sitte|Diese Norm gilt unabhängig von einem anderslautenden Vertrag.
Wie ordnen Sie einen staatlichen Strafanspruch ein?|Nach einem Diebstahl erhebt die Staatsanwaltschaft Anklage. Welches Rechtsgebiet ist betroffen?|Öffentliches Recht|Privatrecht|Erbrecht|Strafrecht gehört zum öffentlichen Recht. Ein Schadenersatzanspruch wäre separat zu prüfen.
Wo finden sich die Regeln über die Handlungsfähigkeit natürlicher Personen?|Für einen Fall zur Volljährigkeit schlagen Sie das passende Gesetz auf. Welches ist es?|ZGB|Strafgesetzbuch|Strassenverkehrsgesetz|Art. 11 ff. ZGB regeln die Stellung natürlicher Personen.
In welchem Erlass finden Sie die allgemeinen Regeln über Kaufverträge?|Zwei Privatpersonen streiten über die Lieferung eines gekauften Handys. Welches Gesetz prüfen Sie zuerst?|Obligationenrecht|Bundesverfassung|Strafgesetzbuch|Der Kaufvertrag ist in Art. 184 ff. OR geregelt.
Welche Art von Norm erlaubt Abweichungen ausschliesslich zugunsten der geschützten Partei?|Eine Regel erlaubt mehr, aber keinesfalls weniger als den gesetzlichen Mindestschutz. Wie heisst sie?|Relativ zwingend|Vollständig dispositiv|Absolut zwingend|In eine Richtung bleibt den Vertragsparteien Spielraum.
Welchem Recht ist die Erteilung einer Baubewilligung zuzuordnen?|Die Baubehörde lehnt einen Antrag auf einen Anbau durch Verfügung ab. Welcher Bereich ist betroffen?|Öffentliches Recht|Privatrecht|Erbrecht|Die Behörde entscheidet hoheitlich über ein Gesuch.`,
`Was verlangt Art. 2 Abs. 1 ZGB bei der Erfüllung von Pflichten?|Welcher Grundsatz verlangt loyales Verhalten im Rechtsverkehr?|Treu und Glauben|Beweislast|Rechtsfähigkeit|Art. 2 Abs. 1 ZGB verlangt ein faires und loyales Verhalten.
Was schützt Art. 2 Abs. 2 ZGB ausdrücklich nicht?|Ein Recht wird offensichtlich zweckwidrig einzig zur Schikane verwendet. Was ist zu prüfen?|Offenbarer Rechtsmissbrauch|Guter Glaube|Urteilsfähigkeit|Ein offensichtlicher Missbrauch findet keinen Rechtsschutz.
Was wird vermutet, wenn das Gesetz daran eine Rechtswirkung knüpft?|Eine Person weiss trotz gebotener Aufmerksamkeit nichts von einem Rechtsmangel. Welches Konzept passt?|Guter Glaube|Rechtsmissbrauch|Beweislast|Art. 3 ZGB betrifft die gutgläubige Unkenntnis eines Mangels.
Wann kann man sich nicht auf guten Glauben berufen?|Ein Käufer ignoriert klare Warnzeichen, die ihm bei normaler Sorgfalt aufgefallen wären. Was fehlt?|Gebotene Aufmerksamkeit|Volljährigkeit|Eine Staatsbewilligung|Art. 3 Abs. 2 ZGB verlangt die Aufmerksamkeit, die unter den Umständen erwartet werden darf.
Wer beweist nach der Grundregel von Art. 8 ZGB eine umstrittene Tatsache?|Wer trägt grundsätzlich den Beweis für eine anspruchsbegründende Tatsache?|Wer daraus ein Recht ableitet|Immer die beklagte Person|Immer der Staat|Die Grundregel gilt, soweit das Gesetz nichts anderes bestimmt.
Eine Person fordert ein Darlehen zurück. Wer muss die bestrittene Gewährung grundsätzlich beweisen?|Mia behauptet, sie habe Ben ein Darlehen gewährt. Wer belegt dessen Gewährung, wenn Ben sie bestreitet?|Die darlehensgebende Person|Die Polizei|Immer die Gegenseite|Art. 8 ZGB weist die Beweislast für die anspruchsbegründende Tatsache grundsätzlich der fordernden Person zu.
Die Schuld steht fest. Wer beweist eine bestrittene Rückzahlung?|Nils sagt, er habe sein Darlehen bereits getilgt. Wer muss die Zahlung grundsätzlich belegen?|Die Person, die sich auf die Zahlung beruft|Die Bank in jedem Fall|Die Gläubigerin|Aus der Tilgung leitet die zahlende Person das Erlöschen der Schuld ab. Art. 8 ZGB.
Welcher Grundsatz steht in Art. 8 Abs. 1 BV?|Eine Behörde behandelt vergleichbare Fälle ohne sachlichen Grund unterschiedlich. Was ist berührt?|Rechtsgleichheit|Vertragsfreiheit|Beweislast|Art. 8 BV verlangt Rechtsgleichheit. Art. 8 ZGB regelt dagegen die Beweislast.
Das Gesetz verweist auf gerichtliches Ermessen. Was ist nach Art. 4 ZGB massgebend?|Das Gericht muss nach Würdigung der Umstände entscheiden. Woran richtet es sein Ermessen aus?|Recht und Billigkeit|Persönliche Vorlieben|Zufall|Art. 4 ZGB verlangt eine sachgerechte Entscheidung im Einzelfall.
Was prüft das Gericht gemäss Art. 1 ZGB bei einer echten Gesetzeslücke zuerst?|Das Gesetz enthält auch nach Auslegung keine passende Regel. Welcher Schritt folgt vor der richterlichen Regelbildung?|Gewohnheitsrecht suchen|Klage automatisch abweisen|Eine Abstimmung durchführen|Erst wenn auch das Gewohnheitsrecht fehlt, bildet das Gericht eine Regel wie ein Gesetzgeber.`,
`Wie heisst ein Träger von Rechten und Pflichten?|Mara kann Eigentümerin eines Velos sein. Welche Rolle hat sie in dieser Beziehung?|Rechtssubjekt|Rechtsobjekt|Rechtsquelle|Personen sind Trägerinnen von Rechten und Pflichten.
Was ist der Gegenstand eines Eigentumsrechts?|Ein Velo gehört Mara. Welche Rolle hat das Velo?|Rechtsobjekt|Rechtssubjekt|Juristische Person|Die Sache ist das Objekt, auf das sich das Eigentum bezieht.
Wie bezeichnet das ZGB einen Menschen im Personenrecht?|Noah arbeitet als Pflegefachmann. Was ist Noah rechtlich?|Natürliche Person|Juristische Person|Rechtsobjekt|Jeder Mensch ist eine natürliche Person.
Wie ordnen Sie eine eingetragene Aktiengesellschaft ein?|Eine Spital AG erwirbt ein Grundstück. Was ist die AG?|Juristische Person|Natürliche Person|Rechtsobjekt|Die AG ist eine eigene Rechtsperson.
Welche dieser Personen kann selbst Eigentümerin sein?|Ein Sportverein mit eigener Rechtspersönlichkeit kauft Bälle. Wer wird bei der Übergabe an den Verein Eigentümer?|Der Verein|Automatisch der Präsident|Jedes Mitglied einzeln|Ein rechtsfähiger Verein hat eigenes Vermögen.
Welche der folgenden Einheiten ist eine juristische Person?|Wer besitzt hier eine eigene Rechtspersönlichkeit neben den beteiligten Menschen?|Eine eingetragene GmbH|Ein einzelner Laptop|Eine lose Warteschlange|Eine GmbH besitzt eine eigene Rechtspersönlichkeit.
Welches Beispiel bezeichnet ein Rechtsobjekt?|Ein Unternehmen kauft einen Lieferwagen von einer Privatperson. Was ist hier die Sache?|Der Lieferwagen|Die Verkäuferin|Die Käuferin|Der Wagen ist Gegenstand des Geschäfts.
Wie handelt eine juristische Person nach aussen?|Wer bringt gemäss Art. 55 ZGB den Willen einer juristischen Person zum Ausdruck?|Ihre Organe|Immer das Gericht|Alle Kunden gemeinsam|Die Organe können die juristische Person durch ihr Handeln verpflichten.
Welches Recht setzt zwingend einen Menschen voraus?|Was kann eine AG auch bei vollständiger Organisation nicht tun?|Heiraten|Ein Haus besitzen|Eine Rechnung bezahlen|Art. 53 ZGB nimmt Rechte aus, die natürliche Eigenschaften des Menschen voraussetzen.
Wer kann grundsätzlich Träger eines Eigentumsrechts sein?|Wer kann rechtlich Eigentümer eines Computers sein?|Menschen und juristische Personen|Nur erwachsene Menschen|Nur Unternehmen|Auch Kinder und juristische Personen können Eigentum haben.`,
`Was ist die Fähigkeit, Rechte und Pflichten zu haben?|Ein Säugling hat ein eigenes Sparguthaben. Welche Fähigkeit genügt dafür?|Rechtsfähigkeit|Handlungsfähigkeit|Volljährigkeit|Art. 11 ZGB unterscheidet das Haben von Rechten vom eigenen rechtswirksamen Handeln.
Was beschreibt Art. 12 ZGB?|Welche Fähigkeit betrifft das Begründen von Rechten und Pflichten durch eigenes Handeln?|Handlungsfähigkeit|Rechtsfähigkeit allein|Zahlungsfähigkeit|Art. 12 ZGB bezieht sich auf das eigene Handeln.
Wer ist nach Art. 11 ZGB rechtsfähig?|Welche Menschen können gemäss ZGB Träger von Rechten sein?|Alle Menschen|Nur Volljährige|Nur Personen mit Schweizer Pass|Art. 11 ZGB knüpft die Rechtsfähigkeit weder an Alter noch Nationalität.
Wann beginnt die Persönlichkeit nach der Grundregel von Art. 31 ZGB?|Mit welchem Ereignis beginnt die Persönlichkeit eines lebend geborenen Kindes gemäss Art. 31 Abs. 1 ZGB?|Mit der vollendeten Lebendgeburt|Beim Schuleintritt|Mit der Eintragung des Namens|Für das ungeborene Kind gilt zusätzlich der Vorbehalt der Lebendgeburt in Abs. 2.
Was gilt bei Verlust der Urteilsfähigkeit für die Rechtsfähigkeit?|Ein Mensch kann nach einem Unfall keine Entscheidungen treffen. Verliert er damit die Fähigkeit, Rechte zu haben?|Sie bleibt erhalten|Sie endet sofort|Sie ruht bis zur Genesung|Urteilsfähigkeit und Rechtsfähigkeit sind getrennt zu prüfen. Art. 11 ZGB.
Kann ein Kind Eigentum haben, obwohl es Verträge nicht frei abschliessen kann?|Kann ein dreijähriges Kind ein ihm gehörendes Velo besitzen und Eigentümer sein?|Ja, es ist rechtsfähig|Nein, es ist minderjährig|Nur wenn es urteilsfähig ist|Art. 11 ZGB gilt unabhängig von der Fähigkeit zum Vertragsschluss.
Wann endet die Persönlichkeit eines Menschen nach Art. 31 Abs. 1 ZGB?|Welches Ereignis beendet nach der gesetzlichen Grundregel die Persönlichkeit einer natürlichen Person?|Tod|Pensionierung|Verlust der Urteilsfähigkeit|Art. 31 Abs. 1 ZGB knüpft das Ende der Persönlichkeit an den Tod.
Welche Fähigkeit setzt gemäss Art. 13 ZGB grundsätzlich Volljährigkeit und Urteilsfähigkeit voraus?|Welcher Begriff bezeichnet die allgemeine Fähigkeit, selbst wirksam Verpflichtungen einzugehen?|Handlungsfähigkeit|Rechtsfähigkeit|Geschäftserfahrung|Art. 13 ZGB nennt die beiden Voraussetzungen. Besondere Einschränkungen sind gesondert zu prüfen.
Was braucht eine juristische Person nach Art. 54 ZGB zur Handlungsfähigkeit?|Eine Stiftung hat Rechtspersönlichkeit. Was benötigt sie für die Handlungsfähigkeit?|Alle unentbehrlichen Organe|Ein Mindestalter von 18 Jahren|Eine natürliche Person als Eigentümerin|Entscheidend ist die Bestellung der gemäss Gesetz und Statuten nötigen Organe.
Was gilt für die Rechtsfähigkeit vor der Geburt?|Unter welcher Bedingung ist ein ungeborenes Kind nach Art. 31 Abs. 2 ZGB bereits rechtsfähig?|Es wird lebend geboren|Es erhält bereits einen Vornamen|Es wird später volljährig|Die Rechtsfähigkeit vor der Geburt steht unter dem Vorbehalt der Lebendgeburt.`,
`Wann wird eine Person in der Schweiz volljährig?|Sam feiert heute den 18. Geburtstag. Welcher Status ist jetzt erreicht?|Volljährig ab 18|Volljährig ab 16|Volljährig ab 20|Art. 14 ZGB setzt die Volljährigkeit auf 18 Jahre fest.
Worauf kommt es bei der Urteilsfähigkeit an?|Was muss eine Person hinsichtlich der konkreten Entscheidung können?|Vernunftgemäss handeln|Ein eigenes Konto führen|Ein bestimmtes Einkommen erzielen|Art. 16 ZGB betrifft die Fähigkeit zu vernunftgemässem Handeln.
Ist die Urteilsfähigkeit an ein starres Mindestalter gebunden?|Gilt ein Kind für jede denkbare Handlung ab demselben Geburtstag als urteilsfähig?|Nein, es kommt auf die konkrete Handlung an|Ja, ab 14 immer|Ja, ab 18 rückwirkend|Entscheidend sind die Anforderungen der Handlung und die Fähigkeiten im betreffenden Moment.
Was gilt für eine urteilsfähige 17-jährige Person ohne weitere Besonderheiten?|Leo ist 17 und versteht einen Vertrag. Ist Leo deshalb allgemein voll handlungsfähig?|Nein, die Volljährigkeit fehlt|Ja, Verständnis allein reicht|Nein, die Rechtsfähigkeit fehlt|Art. 13 und 17 ZGB. Art. 19 ZGB lässt bestimmte selbstständige Handlungen zu.
Kann ein vorübergehender Zustand die Urteilsfähigkeit aufheben?|Ein Erwachsener kann wegen eines schweren Rauschs eine Handlung überhaupt nicht mehr beurteilen. Wie ist er dabei einzuordnen?|Für diese Handlung urteilsunfähig|Dauerhaft rechtsunfähig|Automatisch minderjährig|Nach Art. 16 ZGB ist die tatsächliche Auswirkung des Zustands entscheidend.
Reicht eine Diagnose für die Beurteilung der Urteilsfähigkeit allein aus?|Eine Person mit psychischer Erkrankung versteht die Entscheidung und kann vernunftgemäss handeln. Was gilt für diesen Entscheid?|Sie ist urteilsfähig|Sie ist zwingend urteilsunfähig|Sie ist nicht rechtsfähig|Entscheidend ist die konkrete Fähigkeit und nicht die Diagnose allein. Art. 16 ZGB.
Wie wirkt sich eine umfassende Beistandschaft aus?|Eine erwachsene Person steht unter umfassender Beistandschaft. Welchen Status nennt Art. 17 ZGB?|Handlungsunfähig|Rechtsunfähig|Minderjährig|Art. 17 ZGB nennt ausdrücklich die umfassende Beistandschaft.
Wann muss die Urteilsfähigkeit für einen Vertragsabschluss vorliegen?|Zwischen Unterschrift und Prozess liegen sechs Monate. Welcher Zeitpunkt ist für die Urteilsfähigkeit beim Abschluss relevant?|Beim Abschluss|Erst beim Prozess|Am nächsten Geburtstag|Die Fähigkeit wird für die konkrete Handlung zu ihrem Zeitpunkt beurteilt.
Was ist die Grundfolge fehlender Urteilsfähigkeit nach Art. 18 ZGB?|Eine urteilsunfähige Person will allein einen Vertrag abschliessen. Was gilt vorbehaltlich gesetzlicher Ausnahmen?|Die Handlung entfaltet keine rechtliche Wirkung|Der Vertrag ist immer gültig|Die Person verliert ihr Eigentum|Art. 18 ZGB behält gesetzliche Ausnahmen vor.
Können Volljährigkeit und fehlende Urteilsfähigkeit zusammen vorliegen?|Ist es möglich, dass eine 30-jährige Person eine konkrete Entscheidung nicht vernunftgemäss treffen kann?|Ja, das sind verschiedene Voraussetzungen|Nein, ab 18 ist man stets urteilsfähig|Nur bei fehlendem Einkommen|Volljährigkeit beschreibt das Alter. Urteilsfähigkeit betrifft das konkrete Handeln.`,
`Eine urteilsfähige 15-Jährige kauft ein Brötchen für zwei Franken. Welche Ausnahme passt?|Ein urteilsfähiger 14-Jähriger besorgt sich ein günstiges Tram-Einzelticket. Welche Regel erlaubt das in der Regel selbstständig?|Geringfügige Alltagssache|Unentgeltlicher Vorteil|Allgemeine Volljährigkeit|Art. 19 Abs. 2 ZGB erlaubt geringfügige Angelegenheiten des täglichen Lebens.
Mila, 16 und urteilsfähig, erhält ein Buch ohne Gegenleistung. Warum kann sie es annehmen?|Ein urteilsfähiger 13-Jähriger erhält ein Computerspiel ohne Auflagen geschenkt. Welche Ausnahme greift?|Unentgeltlicher Vorteil|Entgeltlicher Vertrag|Umfassende Beistandschaft|Art. 19 Abs. 2 ZGB erlaubt rein unentgeltliche Vorteile.
Eine urteilsfähige 16-Jährige ohne eigenes Einkommen bestellt ein teures Jahresabo auf Rechnung. Was braucht sie grundsätzlich?|Ein urteilsfähiger 15-Jähriger ohne eigene freie Mittel kauft ein Töffli für 3000 Franken auf Kredit. Was ist nötig?|Zustimmung der gesetzlichen Vertretung|Nur eine mündliche Zusage eines Freundes|Nichts, weil er urteilsfähig ist|Art. 19 Abs. 1 ZGB. Ohne Sonderregel oder Ausnahme ist für diese Verpflichtung eine Zustimmung nötig.
Die Eltern stimmen einem zustimmungsbedürftigen Kauf erst nachher zu. Wie nennen Sie diesen Vorgang?|Die gesetzliche Vertreterin billigt nachträglich einen teuren Kauf ihrer urteilsfähigen Tochter. Was liegt vor?|Nachträgliche Genehmigung|Widerruf|Schenkung|Art. 19a Abs. 1 ZGB ermöglicht grundsätzlich eine nachträgliche Genehmigung.
Ein urteilsfähiger 16-Jähriger zerstört absichtlich ein fremdes Velo. Welcher Grundsatz gilt?|Eine urteilsfähige 15-Jährige beschädigt vorsätzlich und widerrechtlich ein Fenster. Ist eigene Haftung denkbar?|Eigene Schadenersatzpflicht ist möglich|Nur die Eltern können haften|Minderjährige haften niemals|Art. 19 Abs. 3 ZGB erfasst unerlaubte Handlungen. Die Haftungsvoraussetzungen müssen vorliegen.
Für ein Geschäft ist Zustimmung nötig. Die Vertretung verweigert sie definitiv. Was geschieht mit schon erbrachten Leistungen?|Ein nicht genehmigter Kauf wird rückabgewickelt. Was dürfen beide Seiten grundsätzlich verlangen?|Rückgabe der Leistungen|Automatische Vertragsverlängerung|Doppelten Kaufpreis|Art. 19b Abs. 1 ZGB. Für die handlungsunfähige Person gelten besondere Haftungsgrenzen.
Ein urteilsfähiger Minderjähriger möchte auf eine wertvolle Forderung verzichten. Was ist grundsätzlich erforderlich?|Eine 16-Jährige will ohne Gegenleistung ein wichtiges Recht aufgeben. Welche Regel greift grundsätzlich?|Zustimmung der gesetzlichen Vertretung|Zustimmung aller Klassenmitglieder|Keine, weil nichts gekauft wird|Art. 19 Abs. 1 ZGB betrifft auch die Aufgabe von Rechten.
Wie kann die Zustimmung vorab grundsätzlich erteilt werden?|Muss eine vorgängige Zustimmung nach der Grundregel in Art. 19a ZGB immer schriftlich erfolgen?|Ausdrücklich oder stillschweigend|Nur mit Gerichtsbeschluss|Nur schriftlich|Art. 19a Abs. 1 ZGB behält abweichende gesetzliche Regelungen vor.
Welche Norm regelt die selbstständige Ausübung höchstpersönlicher Rechte durch urteilsfähige Minderjährige?|Wo prüfen Sie die gesetzliche Ausnahme für Rechte, die einer urteilsfähigen Person um ihrer Persönlichkeit willen zustehen?|Art. 19c ZGB|Art. 14 ZGB|Art. 8 BV|Art. 19c ZGB erlaubt dies grundsätzlich, unter Vorbehalt besonderer Zustimmungserfordernisse.
Wo finden Sie die Grundregel für zustimmungsbedürftige Verpflichtungen urteilsfähiger Minderjähriger?|Eine 17-Jährige ohne freie Mittel möchte einen teuren mehrjährigen Vertrag schliessen. Welchen Absatz prüfen Sie für die Zustimmung zuerst?|Art. 19 Abs. 1 ZGB|Art. 11 Abs. 1 ZGB|Art. 3 Abs. 1 ZGB|Art. 19 Abs. 1 ZGB regelt Verpflichtungen und Rechtsverzichte. Ausnahmen stehen unter anderem in Abs. 2.`];
const starter=material.map((text,g)=>text.split('\n').flatMap((line,i)=>{
 const [a,b,...fields]=line.split('|');
 return [a,b].map((q,j)=>({id:'lv'+g+'_'+i+'_'+j,q,answers:fields.slice(0,3),why:fields[3]}));
}));

/* Optionaler zweiter Lösungsschritt beim Glücksrad. */
starter[7].forEach((item,j)=>{item.article=['19','19','19','19a','19','19b','19','19a','19c','19'][Math.floor(j/2)]});

const formats=['Multiple Choice','Begriffs-Bingo','Fälle zuordnen','Satzpuzzle','Im Text markieren','Lückentext','Richtig oder falsch','Im ZGB nachschlagen'];
const oldPool=structuredClone(starter);
const puzzleLines=[
'Wer seine Rechte ausübt|oder seine Pflichten erfüllt,|muss nach Treu und Glauben|handeln.',
'Im Rechtsverkehr|verlangt der Grundsatz|von Treu und Glauben|ein loyales Verhalten.',
'Ein offensichtlicher|Missbrauch eines Rechts|geniesst keinen|rechtlichen Schutz.',
'Wer ein Recht|offensichtlich missbraucht,|kann dafür keinen|Rechtsschutz verlangen.',
'Knüpft das Gesetz Rechtsfolgen|an den guten Glauben,|so wird dieser|grundsätzlich vermutet.',
'Der gute Glaube|wird bei entsprechender gesetzlicher Rechtswirkung|bis zum Gegenbeweis|vermutet.',
'Wer die gebotene Aufmerksamkeit|ausser Acht lässt,|kann sich unter Umständen|nicht auf guten Glauben berufen.',
'Wer klare Warnzeichen ignoriert,|kann sich bei fehlender Sorgfalt|nicht auf seinen guten Glauben|berufen.',
'Wer aus einer Tatsache|ein Recht ableitet,|muss sie grundsätzlich|beweisen.',
'Die Beweislast trägt grundsätzlich,|wer aus der behaupteten|Tatsache ein Recht|ableitet.',
'Wer die Rückzahlung eines Darlehens verlangt,|muss grundsätzlich|die bestrittene Darlehensgewährung|beweisen.',
'Mia fordert ihr Darlehen zurück.|Bestreitet Ben die Gewährung,|trägt Mia dafür grundsätzlich|die Beweislast.',
'Wer sich auf die Tilgung|einer Schuld beruft,|muss die bestrittene Zahlung|grundsätzlich beweisen.',
'Nils behauptet, er habe schon bezahlt.|Wird die Rückzahlung bestritten,|trägt Nils dafür grundsätzlich|die Beweislast.',
'Die Bundesverfassung|garantiert allen Menschen|die Gleichheit|vor dem Gesetz.',
'Behörden dürfen vergleichbare Fälle|ohne sachlichen Grund|nicht unterschiedlich|behandeln.',
'Verweist das Gesetz auf richterliches Ermessen,|entscheidet das Gericht|nach Recht|und Billigkeit.',
'Gerichtliches Ermessen|ist an die Grundsätze|von Recht und Billigkeit|gebunden.',
'Bei einer echten Gesetzeslücke|prüft das Gericht zunächst,|ob eine Regel des Gewohnheitsrechts|besteht.',
'Erst wenn Gesetz und Gewohnheitsrecht schweigen,|bildet das Gericht|eine Regel wie ein|Gesetzgeber.'
];
const marks=[
'Markieren Sie das Rechtssubjekt.|[Lara] kauft ein Velo.',
'Wem gehört der Gegenstand?|Das Buch gehört [Mara].',
'Markieren Sie das Rechtsobjekt.|Jan verkauft sein [Velo] an Emma.',
'Welches Wort bezeichnet eine Sache?|Nico übergibt den [Schlüssel] an Lisa.',
'Markieren Sie die natürliche Person.|Die Spital AG beschäftigt [Noah].',
'Wer ist hier ein Mensch?|[Aylin] leitet die Basler Sport GmbH.',
'Markieren Sie die Rechtsform der juristischen Person.|Die Alpenblick [AG] beschäftigt Sara.',
'Welches Kürzel kennzeichnet hier eine juristische Person?|Jan gründet eine [GmbH].',
'Wer kauft im eigenen Namen?|Der [Verein] kauft über seinen Vorstand Bälle.',
'Wer erwirbt das Eigentum?|Der Trainer nimmt für den [Verein] die gekauften Trikots entgegen.',
'Markieren Sie die juristische Person.|Die [GmbH] vermietet Lara ein Büro.',
'Welche Rechtsform besitzt eigene Rechtspersönlichkeit?|Luca arbeitet für eine eingetragene [GmbH].',
'Markieren Sie das Rechtsobjekt.|Die AG erwirbt einen [Lieferwagen] von Anna.',
'Welche Sache wechselt den Eigentümer?|Nina verkauft der Firma ihren [Computer].',
'Wer handelt für die AG gemäss Art. 55 ZGB?|Die [Organe] vertreten die Gesellschaft im Rechtsverkehr.',
'Markieren Sie den Fachbegriff für die Handelnden nach Art. 55 ZGB.|Die juristische Person handelt durch ihre [Organe].',
'Welche Handlung bleibt Menschen vorbehalten?|Eine AG kann kaufen und verkaufen, aber nicht [heiraten].',
'Welche Handlung setzt einen Menschen voraus?|Ein Haus erwerben oder [heiraten] sind verschiedene Rechtsgeschäfte.',
'Markieren Sie den neuen Eigentümer.|Die Verkäuferin überträgt der [AG] das Eigentum am Computer.',
'Markieren Sie die Eigentümerin.|Das Auto gehört [Lina] und wird der GmbH vermietet.'
];
const gaps=[
'Die Fähigkeit, Rechte und Pflichten zu haben, heisst [Rechtsfähigkeit].',
'Ein Säugling kann Rechte haben. Das zeigt seine [Rechtsfähigkeit].',
'Die Fähigkeit, durch eigenes Handeln Rechte und Pflichten zu begründen, heisst [Handlungsfähigkeit].',
'Art. 12 ZGB umschreibt den Inhalt der [Handlungsfähigkeit].',
'Nach Art. 11 ZGB ist jeder Mensch [rechtsfähig].',
'Unabhängig von ihrer Nationalität sind alle Menschen [rechtsfähig].',
'Die Persönlichkeit beginnt mit der vollendeten [Lebendgeburt].',
'Ein Kind muss bei vollendeter Geburt [leben], damit die Persönlichkeit beginnt.',
'Auch wer urteilsunfähig wird, behält seine [Rechtsfähigkeit].',
'Wer momentan nicht urteilsfähig ist, bleibt dennoch [rechtsfähig].',
'Ein Kind kann Eigentümer sein, weil es [rechtsfähig] ist.',
'Um selbst Rechte zu haben, braucht ein Kind nur die [Rechtsfähigkeit].',
'Die Persönlichkeit endet gemäss Art. 31 ZGB mit dem [Tod].',
'Geburt und [Tod] bilden die zeitlichen Grenzen der Persönlichkeit nach Art. 31 Abs. 1 ZGB.',
'Wer volljährig und urteilsfähig ist, besitzt grundsätzlich die [Handlungsfähigkeit].',
'Nach der Grundregel von Art. 13 ZGB ist eine volljährige und urteilsfähige Person [handlungsfähig].',
'Für ihre Handlungsfähigkeit braucht eine juristische Person die unentbehrlichen [Organe].',
'Die nach Gesetz und Statuten notwendigen [Organe] müssen bestellt sein.',
'Vor der Geburt besteht Rechtsfähigkeit unter dem Vorbehalt der [Lebendgeburt].',
'Die Rechtsfähigkeit vor der Geburt setzt voraus, dass das Kind [lebend] geboren wird.'
];
function gapData(line){const parts=line.match(/^(.*?)\[([^\]]+)\](.*)$/);return {text:parts[1]+'___'+parts[3],word:parts[2]}}
starter[3].forEach((q,j)=>{q.parts=puzzleLines[j].split('|');q.q=['Treu und Glauben','Rechtsmissbrauch','Guter Glaube','Gebotene Sorgfalt','Beweislast','Darlehensgewährung','Rückzahlung','Rechtsgleichheit','Gerichtliches Ermessen','Gesetzeslücken'][j>>1]});
starter[4].forEach((q,j)=>{let [prompt,line]=marks[j].split('|');q.q=prompt;Object.assign(q,gapData(line));if(j===1)q.why='Mara ist die Eigentümerin des Buches.';if(j===7)q.why='Eine eingetragene GmbH ist eine juristische Person.';if(j===13)q.why='Der Computer ist Gegenstand des Kaufvertrags.'});
starter[5].forEach((q,j)=>{Object.assign(q,gapData(gaps[j]));q.q=q.text});
starter[7].forEach((q,j)=>{q.article=['19','19','19','19a','19','19b','19','19a','19c','19'][j>>1];q.paragraph=['2','2','1','1','3','1','1','1','1','1'][j>>1]});

