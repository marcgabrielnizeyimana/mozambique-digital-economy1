const L = require("./lib.js");
const { D, fs, path, ROOT, NAVY, GREY, FONT, W, FILL, body, bullet, frontTitle, spacer, caption, note, table, sheet, keyBox, figure, footer, REG, resetCounters } = L;
const { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, BorderStyle, HeadingLevel, LevelFormat, NumberFormat, TabStopType, LeaderType, SectionType } = D;
const PAGES = fs.existsSync(path.join(__dirname, "pages.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, "pages.json"))) : {};
const csv = (f) => { const t = fs.readFileSync(path.join(ROOT, f.includes("/") ? f : "sql/results/" + f + ".csv"), "utf8").trim().split(/\r?\n/); const h = t[0].split(","); return t.slice(1).map(l => { const v = l.split(","); return Object.fromEntries(h.map((k, i) => [k, v[i]])); }); };
const n0 = (x) => Number(x).toLocaleString("en-US");
const f1 = (x) => Number(x).toFixed(1), f2 = (x) => Number(x).toFixed(2);
const HEADS = [];
const H2 = (t) => { HEADS.push({ level: 2, text: t }); return L.h2(t); };
const H1p = (t) => { HEADS.push({ level: 1, text: t }); return new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, keepNext: true, children: [new TextRun({ text: t, font: FONT })] }); };
const R = (t) => ({ t, align: "right" });
const fig = (file, title, src) => figure(file, title, src || "Source: World Bank WDI via FRED and TheGlobalEconomy.com; author's SQL and Excel calculations.");
const G = (t) => ({ t, fill: FILL.green }), A = (t) => ({ t, fill: FILL.amber }), O = (t) => ({ t, fill: FILL.orange });
const code = (lines) => lines.map((t, i) => new Paragraph({ keepLines: true, keepNext: i < lines.length - 1, spacing: { after: i === lines.length - 1 ? 160 : 0, line: 228 }, shading: { type: D.ShadingType.CLEAR, fill: "F3F6FA", color: "auto" }, indent: { left: 120, right: 120 }, children: [new TextRun({ text: t || " ", font: "Courier New", size: 16, color: "222222" })] }));

function content() {
  HEADS.length = 0; resetCounters();
  const ind = csv("data/mozambique_indicators_2000_2024.csv"), elec = csv("data/electricity_access_2017_2024.csv");
  const q01 = csv("q01_snapshot_by_year"), q02 = csv("q02_cagr_2010_2024"), q03 = csv("q03_top_internet_gains"), q04 = csv("q04_period_summary"), q05 = csv("q05_data_quality_constant_steps"),
    q06 = csv("q06_biggest_mobile_drops"), q07 = csv("q07_gdp_per_capita_growth"), q08 = csv("q08_correlations"), q09 = csv("q09_moving_average_internet_gain"), q10 = csv("q10_electricity_vs_internet"), q11 = csv("q11_internet_to_mobile_ratio");
  const out = []; const add = (...x) => x.flat().forEach(e => out.push(e));

  // ===== Executive summary
  add(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, keepNext: true, children: [new TextRun({ text: "Executive summary", font: FONT })] })); HEADS.push({ level: 1, text: "Executive summary" });
  add(body("This report analyses how fast internet and mobile connectivity grew in Mozambique between 2000 and 2024, and how that growth relates to the size and income of the economy. It combines public World Bank indicators (internet users, mobile subscriptions, GDP, population and, for 2017 to 2024, access to electricity), a SQLite database with 11 analysis queries, and an Excel workbook with 230 formulas and six charts. The Excel and SQL results agree on every figure that was cross-checked."));
  add(body("Headline findings", { bold: true, color: NAVY, keepNext: true, after: 60 }));
  add(bullet("**Internet use grew from almost zero to about 7.1 million people.** Internet users per 100 people rose from 0.11 in 2000 to 20.5 in 2024. Between 2010 and 2024 they grew 12.1% a year, against 5.1% for GDP, 3.0% for population and 2.0% for GDP per capita."));
  add(bullet("**Adoption sped up.** The average yearly gain rose from 0.29 percentage points in 2000-2009 to 0.98 in 2010-2019 and 1.61 in 2020-2024. The biggest jumps were 2018 (+3.1) and 2022 (+2.6), although the gain slowed to +0.98 in 2023 and +0.58 in 2024."));
  add(bullet("**Mobile subscriptions boomed, then fell sharply.** They peaked at 75.8 per 100 in 2015 and dropped to 42.2 by 2017. Subscriptions count SIM cards, not people, so this probably reflects a cleanup of inactive SIMs, but the data cannot confirm the cause."));
  add(bullet("**Connectivity became deeper, not only wider.** Internet users per mobile subscription rose from 0.13 in 2010 to 0.41 in 2024."));
  add(bullet("**Income per person doubled in nominal dollars, with big shocks.** GDP per capita went from $327 in 2000 to $657 in 2024, but it fell in six years. From 2014 to 2016 it dropped 37%, from $697 to $441."));
  add(bullet("**Connectivity and income move together over time, but not year by year.** The correlation in levels is r = 0.46 for internet and 0.72 for mobile, while the correlation of yearly changes is 0.01. Both series trend upward, so the level correlations are not evidence of cause and effect."));
  add(bullet("**Electricity access improved, but the number of people without power did not fall.** Access rose from 24.3% to 36.9% between 2017 and 2024, yet an estimated 21.3 million people lacked electricity in 2017 and 21.9 million in 2024."));
  add(bullet("**One data-quality flag.** Internet values for 2013 to 2016 rise by exactly 0.5 points every year, which suggests estimated or interpolated values rather than independent measurements."));
  add(body("Implications", { bold: true, color: NAVY, keepNext: true, after: 60, before: 120 }));
  add(bullet("Digital growth is outpacing the economy, so further growth is likely to depend on affordability, electricity and coverage, which this study does not measure."));
  add(bullet("Policy that tracks connectivity should use unique-user measures, not SIM counts, and should flag the 2013 to 2016 estimates."));
  add(bullet("Electricity and internet access should be planned together: population growth is cancelling the gains in the share of people with power."));

  // ===== 1
  add(H1p("1. Study design, evidence base and reading guide"));
  add(H2("1.1 Purpose and structure"));
  add(body("The study asks one question: how fast did internet and mobile connectivity grow in Mozambique over 25 years, and how does that growth relate to the size and income of the economy? It follows the sequence of a typical analyst project: collect public data, model it in a database, analyse it with SQL, rebuild the analysis in Excel, cross-check both, and document the limits."));
  add(body("The report covers eight areas, labelled (a) to (h) in Section 3: internet adoption, acceleration across periods, the mobile boom and fall, depth of connectivity, income per person, the link between connectivity and income, electricity access, and a data-quality flag. Each area states the question, the evidence, the reading and the limits."));
  add(caption("table", "Study at a glance"));
  add(table(["Item", "Content"], [
    ["Question", "How fast did connectivity grow in Mozambique, and how does it relate to income?"],
    ["Period", "2000 to 2024 (25 yearly observations); electricity 2017 to 2024 (8 observations)"],
    ["Indicators", "Internet users per 100, mobile subscriptions per 100, GDP (current US$), population, access to electricity (% of population)"],
    ["Tools", "SQLite (11 queries), Excel (6 sheets, 230 formulas, 6 charts), matplotlib (5 charts in the repository, 4 more in this report)"],
    ["Source", "World Bank World Development Indicators, read through FRED and TheGlobalEconomy.com"],
  ], [2000, 7524], { boldFirst: true }));
  add(note("Source: README and data files of the project repository."));
  add(fig("01_internet_vs_mobile.png", "Internet use and mobile subscriptions per 100 people, 2000 to 2024"));

  add(H2("1.2 Data and files"));
  add(body("All data are public. The four main indicators come from the World Bank's World Development Indicators through the FRED service of the Federal Reserve Bank of St. Louis; the electricity series comes from TheGlobalEconomy.com, which republishes the World Bank indicator EG.ELC.ACCS.ZS. The yearly values were stored as CSV files, loaded into SQLite, and joined in a view that holds the derived metrics."));
  add(caption("table", "Files and tables in the study"));
  add(table(["File or table", "Rows", "Content"], [
    ["data/mozambique_indicators_2000_2024.csv", R("25"), "Internet, mobile, GDP and population, one row per year"],
    ["data/electricity_access_2017_2024.csv", R("8"), "Access to electricity (% of population), 2017 to 2024"],
    ["data/mozambique.db", R("n/a"), "SQLite database with both tables and the view v_enriched"],
    ["sql/01_schema.sql", R("n/a"), "Tables, CHECK constraints and the enriched view"],
    ["sql/02_analysis.sql", R("11"), "Eleven named analysis queries (q01 to q11)"],
    ["excel/mozambique_digital_economy.xlsx", R("6"), "Six sheets: Overview, Data, Summary, Electricity, Charts, Notes & Sources"],
  ], [3900, 900, 4724], { boldFirst: true }));
  add(note("The view v_enriched adds GDP per capita, estimated internet users, yearly changes, growth rates and a period label."));
  add(caption("table", "Indicators and units"));
  add(table(["Indicator", "Unit", "Source series"], [
    ["Internet users", "Per 100 people", "ITNETUSERP2MOZ (World Bank WDI via FRED)"],
    ["Mobile cellular subscriptions", "Per 100 people", "ITCELSETSP2MOZ (World Bank WDI via FRED)"],
    ["GDP", "Current US dollars", "MKTGDPMZA646NWDB (World Bank via FRED)"],
    ["Population", "People", "POPTOTMZA647NWDB (World Bank via FRED)"],
    ["Access to electricity", "% of population", "EG.ELC.ACCS.ZS (World Bank WDI via TheGlobalEconomy.com)"],
  ], [3000, 2000, 4524], { boldFirst: true }));

  add(H2("1.3 Tools and method"));
  add(bullet("**SQL (SQLite 3.35 or newer):** CTEs, window functions (LAG, RANK, moving averages with ROWS BETWEEN), CASE, POWER and SQRT, joins, a view, and a Pearson correlation built from plain SUM aggregates."));
  add(bullet("**Excel:** every calculated cell is a formula (INDEX/MATCH, SUMIFS-style lookups, AVERAGEIFS, CORREL, MAX, MIN, COUNTIF). The workbook holds 230 formulas and no errors."));
  add(bullet("**Cross-check:** the Excel results were compared with the SQL results (Section 4)."));
  add(bullet("**Derived measures:** GDP per capita = GDP / population; estimated internet users = rate x population / 100; growth = yearly change; CAGR = (end / start)^(1/years) - 1."));

  add(H2("1.4 How strong is the evidence for each finding?"));
  add(body("Strength depends on the quality of the underlying series, the strength of the method and the possibility of a cross-check. In the table below, green means strong, amber partial and orange limited."));
  add(caption("table", "Evidence by finding area"));
  add(table(["Finding area", "Data quality", "Method", "Cross-check", "Main limit"], [
    [{ t: "(a) Internet adoption", bold: true }, A("2013-2016 look estimated"), G("Level, CAGR"), G("SQL = Excel"), "Users per 100, not unique people"],
    [{ t: "(b) Acceleration", bold: true }, A("Same series as (a)"), G("Period averages"), G("SQL = Excel"), "Slowed in 2023 and 2024"],
    [{ t: "(c) Mobile boom and fall", bold: true }, A("SIM cards, not people"), G("Yearly change"), G("SQL = Excel"), "Cause of the fall not in the data"],
    [{ t: "(d) Depth of connectivity", bold: true }, A("Ratio of two proxies"), A("Simple ratio"), G("SQL = Excel"), "Rough proxy only"],
    [{ t: "(e) Income per person", bold: true }, A("Current US$, not real"), G("Growth, ranking"), G("SQL = Excel"), "Exchange rate and inflation mixed in"],
    [{ t: "(f) Connectivity and income", bold: true }, G("Annual, complete"), A("Correlation"), G("SQL = Excel"), "Trends inflate level correlations; not causal"],
    [{ t: "(g) Electricity access", bold: true }, A("Only 2017-2024; one possible revision"), G("Level, people without"), G("SQL = Excel"), "Short series"],
    [{ t: "(h) Data-quality flag", bold: true }, O("Pattern, not proof"), G("Constant-step test"), G("SQL query q05"), "Cause cannot be confirmed"],
  ], [2000, 1800, 1500, 1500, 2724]));
  add(note("Green: strong. Amber: partial. Orange: limited."));
  add(H2("1.5 Reading guide"));
  add(body("Section 2 summarises the data. Section 3 presents the findings by area. Section 4 cross-checks SQL against Excel. Section 5 interprets the results, Section 6 gives an integrated assessment by indicator, Section 7 the implications and Section 8 the limitations and next steps. The annexes hold the full dataset, technical notes, the SQL catalogue, the workbook map and a reconciliation of sources and rounding."));

  // ===== 2
  add(H1p("2. The data at a glance"));
  add(body("The six snapshot years in the table below summarise 25 years of change. Internet use rose from almost nothing to about one person in five, the population grew by about 91%, and GDP per capita doubled in nominal US dollars."));
  add(caption("table", "Snapshot of key indicators, selected years"));
  add(table(["Year", "Internet per 100", "Mobile per 100", "GDP (US$ bn)", "Population (m)", "GDP per capita (US$)", "Internet users (m)"], q01.map(r => [{ t: r.year, bold: true }, R(f2(r.internet_per_100)), R(f1(r.mobile_per_100)), R(f2(r.gdp_usd_bn)), R(f2(r.population_m)), R(n0(r.gdp_per_capita_usd)), R(f2(r.internet_users_m))]), [900, 1400, 1400, 1400, 1400, 1600, 1424], { band: true }));
  add(note("Source: sql/results/q01_snapshot_by_year.csv. Estimated internet users = rate x population / 100."));
  add(body("The four growth rates in the next figure show the central contrast of the study: the number of internet users grew far faster than the economy that surrounds it. Population grew at 3.0% a year, so GDP per capita grew only 2.0% a year even though total GDP grew 5.1%."));
  add(fig("06_cagr_comparison.png", "Compound annual growth rate of internet use, GDP, population and GDP per capita, 2010 to 2024"));

  // ===== 3
  add(H1p("3. Findings by area"));
  add(H2("(a) Internet adoption"));
  add(keyBox("Key findings", [
    "Internet users per 100 people rose from 0.11 in 2000 to 20.5 in 2024, an estimated 7.1 million users out of 34.6 million people.",
    "Between 2010 and 2024 internet use grew 12.1% a year, more than twice the pace of GDP (5.1%) and four times that of GDP per capita (2.0%).",
    "Even in 2024, about four in five Mozambicans are not counted as internet users."]));
  add(spacer(80));
  add(body("The yearly gain is the change in users per 100 people from one year to the next. The five largest gains all fall after 2017, and the largest is 3.1 percentage points in 2018."));
  add(caption("table", "The five largest yearly gains in internet users per 100 people"));
  add(table(["Rank", "Year", "Gain (pp)", "Internet per 100 after the gain"], q03.map(r => [R(r.rank), R(r.year), R(f2(r.gain_pp)), R(f2(r.internet_per_100))]), [1500, 1800, 2400, 3824], { band: true }));
  add(note("Source: sql/results/q03_top_internet_gains.csv (RANK() OVER)."));
  add(fig("03_internet_yearly_gain.png", "Yearly gain in internet users per 100 people"));

  add(H2("(b) Acceleration across periods"));
  add(keyBox("Key findings", [
    "The average yearly gain was 0.29 percentage points in 2000-2009, 0.98 in 2010-2019 and 1.61 in 2020-2024, more than fivefold in two decades.",
    "A three-year moving average smooths the volatile yearly figures: it peaks at 2.16 in 2020 and 2022, then falls to 1.39 in 2024.",
    "Gains slowed to +0.98 in 2023 and +0.58 in 2024, so the acceleration is not guaranteed to continue."]));
  add(spacer(80));
  add(caption("table", "Comparison of three periods"));
  add(table(["Period", "Years", "Avg internet gain (pp/yr)", "Avg mobile per 100", "Avg GDP growth, US$ (%)", "Avg GDP per capita (US$)"], q04.map(r => [{ t: r.period, bold: true }, R(r.years), R(f2(r.avg_internet_gain_pp_per_year)), R(f1(r.avg_mobile_per_100)), R(f1(r.avg_gdp_growth_pct_usd)), R(n0(r.avg_gdp_per_capita_usd))]), [1500, 900, 1800, 1700, 1900, 1724], { band: true }));
  add(note("Source: q04_period_summary.csv (CASE and GROUP BY). GDP growth in current US dollars."));
  add(fig("08_period_comparison.png", "Average yearly gain in internet users per 100 people, by period"));
  add(caption("table", "Yearly gain and three-year moving average, 2017 to 2024"));
  add(table(["Year", "Gain (pp)", "3-year moving average"], q09.filter(r => Number(r.year) >= 2017).map(r => [{ t: r.year, bold: true }, R(f2(r.gain_pp)), R(f2(r.gain_pp_3yr_avg))]), [2400, 3500, 3624], { band: true }));
  add(note("Source: q09_moving_average_internet_gain.csv (AVG OVER ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)."));

  add(H2("(c) The mobile boom and fall"));
  add(keyBox("Key findings", [
    "Mobile subscriptions rose from 0.3 per 100 in 2000 to a peak of 75.8 in 2015.",
    "They then fell to 42.2 by 2017: -20.9 points in 2016 and -12.8 in 2017. A smaller fall of -7.1 points followed in 2021.",
    "Subscriptions count SIM cards, not people. The falls probably reflect the removal of inactive or duplicate SIMs, but the data cannot confirm this."]));
  add(spacer(80));
  add(caption("table", "Years in which mobile subscriptions per 100 people fell"));
  add(table(["Year", "Mobile per 100 after the fall", "Change (pp)"], q06.map(r => [{ t: r.year, bold: true }, R(f1(r.mobile_per_100)), R(f1(r.change_pp))]), [2400, 3500, 3624], { band: true }));
  add(note("Source: q06_biggest_mobile_drops.csv (anomaly detection with a negative-change filter)."));
  add(body("A fall in a stock measure such as subscriptions is not the same as people losing service. A SIM that was sold and never used still counts as a subscription until the operator removes it. This is why the study treats the 2016 and 2017 drops as an anomaly to explain, not as a loss of connectivity."));

  add(H2("(d) Depth of connectivity"));
  add(keyBox("Key findings", [
    "Internet users per mobile subscription rose from 0.12 in 2005 and 0.13 in 2010 to 0.41 in 2024.",
    "The ratio fell to 0.09 in 2015, at the peak of mobile subscriptions, and recovered after the SIM cleanup.",
    "In 2024 there were about 2.4 mobile subscriptions for every internet user."]));
  add(spacer(80));
  add(caption("table", "Internet users per 100 relative to mobile subscriptions per 100"));
  add(table(["Year", "Internet per 100", "Mobile per 100", "Internet-to-mobile ratio"], q11.map(r => [{ t: r.year, bold: true }, R(f1(r.internet_per_100)), R(f1(r.mobile_per_100)), R(f2(r.internet_to_mobile_ratio))]), [1800, 2400, 2400, 2924], { band: true }));
  add(note("Source: q11_internet_to_mobile_ratio.csv. A rough proxy: subscriptions count SIMs, not unique people."));

  add(H2("(e) Income per person"));
  add(keyBox("Key findings", [
    "GDP per capita roughly doubled in nominal US dollars, from $327 in 2000 to $657 in 2024.",
    "It fell in six of the 24 years with a yearly change: 2001, 2009, 2010, 2015, 2016 and 2020.",
    "The worst year was 2016 (-27.7%); from the 2014 peak of $697 to $441 in 2016 income per person fell 37%."]));
  add(spacer(80));
  add(body("GDP here is in current US dollars. A weaker local currency or higher inflation can reduce the dollar figure even when the local economy grows. The study does not separate real growth from currency effects; that is the first next step."));
  const decl = q07.filter(r => r.direction === "decline");
  add(caption("table", "Years in which GDP per capita declined"));
  add(table(["Year", "GDP per capita (US$)", "Change (%)", "Rank of growth (1 = best, 24 = worst)"], decl.map(r => [{ t: r.year, bold: true }, R(n0(r.gdp_per_capita_usd)), R(f1(r.growth_pct)), R(r.growth_rank)]), [1500, 2500, 2000, 3524], { band: true }));
  add(note("Source: q07_gdp_per_capita_growth.csv (CTE, LAG, RANK)."));
  add(fig("07_gdp_per_capita_growth.png", "Yearly change in GDP per capita, orange bars mark declines"));
  add(fig("02_gdp_per_capita.png", "GDP per capita, 2000 to 2024"));

  add(H2("(f) Connectivity and income"));
  add(keyBox("Key findings", [
    "In levels, internet per 100 and GDP per capita have r = 0.46; mobile per 100 and GDP per capita have r = 0.72.",
    "In yearly changes, internet gain and GDP per capita growth have r = 0.01: a good income year is not a good internet year.",
    "Both series trend upward over time, so correlations in levels mostly reflect the shared trend, not a causal link."]));
  add(spacer(80));
  add(caption("table", "Pearson correlations computed in SQL"));
  add(table(["Pair", "Observations", "Pearson r"], q08.map(r => [r.label, R(r.n), R(f2(r.pearson_r))]), [6000, 1700, 1824], { band: true }));
  add(note("Source: q08_correlations.csv (plain SUM aggregates). Excel CORREL gives the same values: 0.464, 0.722 and 0.010."));
  add(fig("09_correlations.png", "Correlations between connectivity and income"));
  add(fig("04_internet_vs_gdp_per_capita.png", "Internet use against GDP per capita, 25 yearly observations"));

  add(H2("(g) Electricity access"));
  add(keyBox("Key findings", [
    "Access to electricity rose from 24.3% of the population in 2017 to 36.9% in 2024.",
    "The estimated number of people without electricity stayed between 20.0 and 21.9 million, because the population kept growing.",
    "Access dipped from 31.1% in 2018 to 29.7% in 2019, which may reflect a revision of the underlying series."]));
  add(spacer(80));
  add(caption("table", "Electricity access, internet use and income, 2017 to 2024"));
  add(table(["Year", "Electricity access (%)", "Internet per 100", "GDP per capita (US$)", "People without power (m)"], q10.map(r => [{ t: r.year, bold: true }, R(f1(r.electricity_access_pct)), R(f1(r.internet_per_100)), R(n0(r.gdp_per_capita_usd)), R(f1(r.people_without_power_m))]), [1100, 2200, 1900, 2100, 2224], { band: true }));
  add(note("Source: q10_electricity_vs_internet.csv (JOIN). People without power = (100 - access) / 100 x population."));
  add(fig("05_electricity_access.png", "Electricity access and people without electricity, 2017 to 2024"));

  add(H2("(h) A data-quality flag"));
  add(keyBox("Key findings", [
    "Internet users per 100 rise by exactly +0.5 points in each of 2013, 2014, 2015 and 2016 (5.5, 6.0, 6.5, 7.0).",
    "A constant step for four years is unlikely in independently measured data; it suggests estimated or interpolated values.",
    "The finding affects the interpretation of 2013 to 2016 as a period of steady, slow growth."]));
  add(spacer(80));
  add(caption("table", "Years with an internet gain of exactly 0.5 points"));
  add(table(["Year", "Internet per 100", "Yearly gain (pp)"], q05.map(r => [{ t: r.year, bold: true }, R(f1(r.internet_users_per_100)), R(f1(r.yoy_pp))]), [2400, 3500, 3624], { band: true }));
  add(note("Source: q05_data_quality_constant_steps.csv (rounded yearly difference equals 0.5)."));
  add(...code(["SELECT year, internet_users_per_100, ROUND(internet_yoy_pp, 6) AS yoy_pp", "FROM v_enriched", "WHERE ROUND(internet_yoy_pp, 6) = 0.5", "ORDER BY year;"]));

  // ===== 4
  add(H1p("4. Triangulation: SQL against Excel"));
  add(body("Every key figure was computed twice, once in SQL and once with Excel formulas, and the results were compared. The table below shows the cross-check for the headline metrics."));
  add(caption("table", "Cross-check of key metrics, SQL against Excel"));
  add(table(["Metric", "SQL", "Excel", "Match"], [
    ["Internet CAGR 2010-2024", "12.1%", "12.1%", G("Yes")], ["GDP CAGR 2010-2024", "5.1%", "5.1%", G("Yes")], ["GDP per capita CAGR 2010-2024", "2.0%", "2.0%", G("Yes")], ["Population CAGR 2010-2024", "3.0%", "3.0%", G("Yes")],
    ["Correlation, internet vs GDP per capita (levels)", "0.464", "0.464", G("Yes")], ["Correlation, mobile vs GDP per capita (levels)", "0.722", "0.722", G("Yes")], ["Correlation, yearly changes", "0.010", "0.010", G("Yes")],
    ["Largest yearly internet gain", "3.10 pp (2018)", "3.10 pp (2018)", G("Yes")], ["Years with GDP per capita decline", "6", "6", G("Yes")], ["Worst GDP per capita change", "-27.7% (2016)", "-27.7% (2016)", G("Yes")],
    ["Average internet gain 2000-09 / 2010-19 / 2020-24", "0.29 / 0.98 / 1.61", "0.29 / 0.98 / 1.61", G("Yes")], ["GDP per capita 2024", "$657", "$657", G("Yes")],
  ], [4500, 1900, 1900, 1224], { band: true }));
  add(note("Excel values are read from the Summary sheet of mozambique_digital_economy.xlsx (formulas, recalculated, zero errors)."));
  add(body("Two independent tools agree on all twelve metrics. This does not prove that the source data are correct, only that the calculations are. The weak points are in the data themselves: the possible estimates in 2013 to 2016, SIM counts that are not people, and GDP in current dollars."));

  // ===== 5
  add(H1p("5. What the numbers mean"));
  add(body("The findings fit together into one story. Internet use grew much faster than the economy, and the gap between the two growth rates is the main result. The reasons are not in the data; falling device and data costs and expanding network coverage are plausible explanations that would need separate evidence."));
  add(bullet("**Growth is real but uneven.** The average yearly gain rose more than fivefold across three periods, but gains of +0.98 in 2023 and +0.58 in 2024 show that the pace can slow."));
  add(bullet("**Mobile numbers need care.** The 2015 peak is a count of SIM cards. The drop to 42.2 per 100 in 2017 should not be read as a loss of users."));
  add(bullet("**Income is volatile.** A 37% fall in GDP per capita from 2014 to 2016 shows how exposed the dollar value of the economy is to shocks and to the exchange rate."));
  add(bullet("**Connectivity and income are linked in levels only.** A correlation of 0.72 between mobile subscriptions and income looks strong, but the correlation of yearly changes is 0.01. The study makes no causal claim."));
  add(bullet("**Electricity is a binding constraint.** With 21.9 million people still without power in 2024, internet growth depends on infrastructure that is expanding more slowly than the population."));

  // ===== 6
  add(H1p("6. Integrated assessment by indicator"));
  add(body("The table below combines the measure, the main result and the main caution for each indicator."));
  add(caption("table", "Integrated assessment by indicator"));
  add(table(["Indicator", "Main result", "Trend", "Main caution"], [
    [{ t: "Internet users per 100", bold: true }, "0.11 (2000) to 20.5 (2024); 7.1 million users", G("Strong growth"), "2013-2016 look estimated; gain slowed in 2023-24"],
    [{ t: "Mobile subscriptions per 100", bold: true }, "Peak 75.8 (2015); 49.5 in 2024", A("Boom, fall, plateau"), "SIM cards, not people"],
    [{ t: "Internet-to-mobile ratio", bold: true }, "0.13 (2010) to 0.41 (2024)", G("Deepening"), "Rough proxy"],
    [{ t: "GDP (current US$)", bold: true }, "$5.9 bn to $22.8 bn; CAGR 5.1% from 2010", A("Growth with shocks"), "Includes exchange-rate effects"],
    [{ t: "Population", bold: true }, "18.1 million to 34.6 million; CAGR 3.0% from 2010", G("Fast growth"), "Offsets per-capita gains"],
    [{ t: "GDP per capita (current US$)", bold: true }, "$327 to $657; six declines; -27.7% in 2016", A("Volatile"), "Not adjusted for inflation"],
    [{ t: "Electricity access", bold: true }, "24.3% to 36.9% (2017-2024); 21.9 million without", A("Improving, short series"), "Possible 2019 revision; 8 years only"],
  ], [2300, 3300, 1700, 2224]));
  add(note("Trend colours: green = clearly positive, amber = positive with caveats."));

  // ===== 7
  add(H1p("7. Recommendations and implications"));
  add(body("These recommendations follow from the findings and apply to anyone using the same indicators for reporting or planning."));
  add(bullet("**Track unique users, not only SIM cards.** Use an unique-subscriber or survey-based measure for internet and mobile reach, and report SIM counts separately."));
  add(bullet("**Report real and nominal income separately.** Add inflation and the MZN/USD exchange rate to separate real growth from currency effects before drawing conclusions about the economy."));
  add(bullet("**Flag estimated years.** Mark the 2013 to 2016 internet values as likely estimates in every chart and table that uses them."));
  add(bullet("**Plan electricity and connectivity together.** Population growth cancels most gains in access, so investment targets should be set in people connected, not only in percentages."));
  add(bullet("**Avoid causal language.** Correlations in levels reflect shared trends; use changes, controls or panel data before claiming that connectivity raises income."));
  add(bullet("**Look below the national average.** Urban and rural areas and provinces differ widely; add subnational data from the national statistics institute (INE)."));

  // ===== 8
  add(H1p("8. Limitations, data reconciliation and next steps"));
  add(bullet("**GDP is in current US dollars,** so exchange-rate moves and inflation affect it. This study does not separate them."));
  add(bullet("**Mobile subscriptions are SIM cards,** not unique people."));
  add(bullet("**Correlation is not causation.** Both internet use and GDP per capita trend upward over time."));
  add(bullet("**Internet values for 2013 to 2016 look estimated** (constant +0.5 step)."));
  add(bullet("**Electricity covers only 2017 to 2024,** and the dip from 31.1% (2018) to 29.7% (2019) may reflect a revision of the underlying series."));
  add(bullet("**National averages hide differences** between urban and rural areas and between provinces."));
  add(bullet("**Secondary sources.** The series were read through FRED and TheGlobalEconomy.com, not directly from the World Bank database, so very recent revisions may not be reflected."));
  add(body("Next steps", { bold: true, color: NAVY, before: 120, keepNext: true, after: 60 }));
  add(bullet("Add inflation and the exchange rate to separate real growth from currency effects."));
  add(bullet("Add urban and rural electricity and internet data, and provincial data from INE."));
  add(bullet("Compare Mozambique with neighbouring countries (South Africa, Tanzania, Malawi, Zambia, Zimbabwe)."));
  add(bullet("Build an interactive dashboard from the same data."));

  // ===== Annexes
  add(H1p("Annex A: Full dataset"));
  add(body("The yearly values used in the study. Source: data/mozambique_indicators_2000_2024.csv."));
  add(caption("table", "Indicators by year, 2000 to 2024"));
  add(table(["Year", "Internet per 100", "Mobile per 100", "GDP (US$ bn)", "Population (m)", "GDP per capita (US$)"], ind.map(r => [{ t: r.year, bold: true }, R(f2(r.internet_users_per_100)), R(f1(r.mobile_subs_per_100)), R(f2(Number(r.gdp_current_usd) / 1e9)), R(f2(Number(r.population) / 1e6)), R(n0(Math.round(Number(r.gdp_current_usd) / Number(r.population))))]), [1000, 1700, 1700, 1700, 1700, 1724], { band: true }));
  add(note("GDP per capita = GDP / population, rounded to whole dollars."));

  add(H1p("Annex B: Statistical and technical notes"));
  add(bullet("**GDP per capita** = GDP (current US$) / population."));
  add(bullet("**Estimated internet users** = internet users per 100 x population / 100."));
  add(bullet("**Yearly gain (pp)** = value in year t minus value in year t-1, in percentage points of the population."));
  add(bullet("**CAGR** = (end value / start value)^(1 / 14) - 1, for 2010 to 2024 (14 years)."));
  add(bullet("**Pearson correlation** r = (n x Sxy - Sx x Sy) / sqrt((n x Sxx - Sx^2)(n x Syy - Sy^2)), computed in SQL from SUM aggregates and in Excel with CORREL."));
  add(bullet("**Moving average** over three years: AVG(gain) OVER (ORDER BY year ROWS BETWEEN 2 PRECEDING AND CURRENT ROW); the first years use the available observations."));
  add(bullet("**People without electricity** = (100 - access %) / 100 x population."));
  add(bullet("**SQLite version:** 3.35 or newer is required for POWER and SQRT."));

  add(H1p("Annex C: SQL query catalogue"));
  add(caption("table", "The eleven analysis queries"));
  add(table(["Query", "Business question", "SQL techniques"], [
    ["q01", "How did the country change between 2000 and 2024?", "View, filtering, rounding, unit conversion"],
    ["q02", "What is the compound growth of each metric (2010-2024)?", "POWER, self-join, UNION ALL"],
    ["q03", "Which years added the most internet users?", "RANK() OVER, LAG (in the view)"],
    ["q04", "How do the three periods compare?", "CASE, GROUP BY, AVG"],
    ["q05", "Are there suspicious repeated values?", "Data-quality check with LAG differences"],
    ["q06", "When did mobile subscriptions fall?", "Anomaly detection"],
    ["q07", "How volatile is GDP per capita?", "CTE, LAG, RANK, CASE"],
    ["q08", "How strong are the relationships?", "Pearson correlation from SUM aggregates"],
    ["q09", "What is the smoothed trend?", "Moving average with ROWS BETWEEN"],
    ["q10", "How does electricity relate to connectivity?", "JOIN across two tables"],
    ["q11", "How deep is internet use relative to mobile?", "Ratio metric"],
  ].map(r => [{ t: r[0], bold: true }, r[1], r[2]]), [900, 4800, 3824], { band: true }));
  add(...code(["WITH s AS (", "  SELECT COUNT(*) AS n, SUM(x) sx, SUM(y) sy, SUM(x*y) sxy, SUM(x*x) sxx, SUM(y*y) syy", "  FROM (SELECT internet_users_per_100 AS x, gdp_per_capita_usd AS y FROM v_enriched)", ")", "SELECT ROUND((n*sxy - sx*sy) / SQRT((n*sxx - sx*sx) * (n*syy - sy*sy)), 3) AS pearson_r", "FROM s;   -- 0.464"]));

  add(H1p("Annex D: Excel workbook map"));
  add(body("The workbook excel/mozambique_digital_economy.xlsx has six sheets and 230 formulas with zero errors. Inputs are blue and formulas black."));
  add(caption("table", "Sheets of the Excel workbook"));
  add(table(["Sheet", "Content"], [
    ["Overview", "Key results that update from live formulas"],
    ["Data", "Input data (blue) and derived columns (black): GDP per capita, estimated internet users, yearly changes, growth rates, period label"],
    ["Summary", "CAGR, correlations (CORREL), largest and smallest values (MAX, MIN, INDEX/MATCH), period comparison (AVERAGEIFS)"],
    ["Electricity", "Electricity table joined to the main data with INDEX/MATCH"],
    ["Charts", "Six charts: lines, columns and scatter"],
    ["Notes & Sources", "Sources, units and limitations"],
  ], [2300, 7224], { band: true, boldFirst: true }));

  add(H1p("Annex E: Reconciliation and data notes"));
  add(caption("table", "Reconciliation of figures"));
  add(table(["Check", "Result"], [
    ["Observations", "25 yearly rows (2000-2024) for the four main indicators; 8 rows (2017-2024) for electricity"],
    ["Correlation pairs", "25 observations for levels; 24 for yearly changes (the first year has no change)"],
    ["Yearly GDP per capita changes", "24 values (2001-2024); 6 declines, 18 increases"],
    ["Excel against SQL", "All 12 cross-checked metrics match (Section 4)"],
    ["Rounding", "GDP and population rounded to whole units; internet and mobile to six decimals; reported figures rounded to 1 or 2 decimals"],
    ["Sources", "World Bank WDI via FRED (four series) and via TheGlobalEconomy.com (electricity); cited as requested by the sources"],
  ], [3300, 6224], { band: true, boldFirst: true }));
  add(note("People without electricity are estimates computed by the author, not published values."));
  return out;
}

function cover() {
  const f = path.join(ROOT, "charts/01_internet_vs_mobile.png"); const [w, h] = L.D ? [1440, 800] : [0, 0];
  const c = [];
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 360 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, space: 8, color: NAVY } }, children: [new TextRun({ text: "DATA ANALYSIS PORTFOLIO STUDY", bold: true, color: NAVY, size: 18, font: FONT, characterSpacing: 60 })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 480, after: 80 }, children: [new TextRun({ text: "Mozambique Digital Connectivity", bold: true, color: NAVY, size: 56, font: FONT })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: "& Economy, 2000 to 2024", bold: true, color: NAVY, size: 56, font: FONT })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: "How internet and mobile growth relate to income and electricity", color: "2E5C8A", size: 26, font: FONT })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 360 }, children: [new TextRun({ text: "SQL  ·  Excel  ·  World Bank public data", color: GREY, size: 20, font: FONT })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: "Narrative report on 25 years of connectivity data: growth, acceleration, the mobile SIM drop, income shocks, electricity access and a data-quality check", size: 20, font: FONT })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(f), transformation: { width: 540, height: Math.round(540 * 800 / 1440) }, altText: { title: "Internet and mobile", description: "Line chart of internet users and mobile subscriptions per 100 people in Mozambique", name: "cover" } })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 200, after: 40 }, border: { top: { style: BorderStyle.SINGLE, size: 8, space: 10, color: NAVY } }, children: [new TextRun({ text: "Public data  ·  Version 1  ·  Report date: 14 December 2026", color: "2E5C8A", size: 18, font: FONT })] }));
  c.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Marc Gabriel Nizeyimana  ·  Maputo, Mozambique", color: GREY, size: 17, font: FONT })] }));
  return c;
}
function tocLine(e) {
  const pg = (PAGES[e.key] ?? "").toString(); const lvl = e.level;
  return new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: W, leader: LeaderType.DOT }], spacing: { after: lvl === 1 ? 80 : 30, before: lvl === 1 ? 80 : 0, line: 240 }, indent: { left: lvl === 1 ? 0 : 280 },
    children: [new TextRun({ text: e.text, bold: lvl === 1, size: lvl === 1 ? 19 : 18, font: FONT }), new TextRun({ text: "\t" + pg, bold: lvl === 1, size: 18, font: FONT })] });
}
function listLine(label, title, k) {
  const pg = (PAGES[k] ?? "").toString();
  return new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: 1134 }, { type: TabStopType.RIGHT, position: W, leader: LeaderType.DOT }], indent: { left: 1134, right: 567, hanging: 1134 }, spacing: { after: 60, line: 240 },
    children: [new TextRun({ text: label, bold: true, color: NAVY, size: 19, font: FONT }), new TextRun({ text: "\t" + title, size: 19, font: FONT }), new TextRun({ text: "\t" + pg, size: 19, font: FONT })] });
}
function front(heads) {
  const out = [];
  out.push(frontTitle("Table of Contents", false));
  heads.forEach(h => out.push(tocLine({ ...h, key: "H:" + h.text })));
  out.push(frontTitle("List of Tables and Figures"));
  out.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [new TextRun({ text: "Tables", bold: true, color: NAVY, size: 24, font: FONT })] }));
  REG.table.forEach(t => out.push(listLine(t.label, t.title, "T:" + t.n)));
  out.push(new Paragraph({ keepNext: true, spacing: { before: 280, after: 80 }, children: [new TextRun({ text: "Figures", bold: true, color: NAVY, size: 24, font: FONT })] }));
  REG.figure.forEach(t => out.push(listLine(t.label, t.title, "F:" + t.n)));
  out.push(frontTitle("Technical Sheet"));
  out.push(sheet([
    ["Report Title", "**Mozambique Digital Connectivity & Economy, 2000 to 2024** – how internet and mobile growth relate to income and electricity"],
    ["Date of Issue", "14 December 2026"], ["Version", "Version 1"],
    ["Period / Date of Activity", "Data period 2000 to 2024 (electricity 2017 to 2024); analysis November 2026"],
    ["Location / Unit", "Mozambique (national level)"],
    ["Entity / Organisation", "Independent portfolio project"],
    ["Client / Requesting Party", "Not applicable (portfolio study for Data Analyst applications)"],
    ["Author(s) / Technical Lead", "Marc Gabriel Nizeyimana – responsible for the report"],
    ["Review / Approval", "Self-reviewed: SQL results cross-checked against the Excel workbook"],
    ["Executive Summary", "Internet use in Mozambique grew from 0.11 to 20.5 users per 100 people between 2000 and 2024, about 7.1 million people, and grew 12.1% a year from 2010, against 5.1% for GDP. Mobile subscriptions peaked at 75.8 per 100 in 2015 and fell to 42.2 by 2017. GDP per capita doubled to $657 but fell in six years, with a 37% drop from 2014 to 2016. Correlations in levels are not matched by correlations in yearly changes (0.01). Electricity access rose to 36.9% while about 21.9 million people remained without power."],
    ["Keywords", "Mozambique; internet; mobile; GDP per capita; electricity access; SQL; Excel; World Bank; data analysis"],
    ["Graphic Design and Layout", "Marc Gabriel Nizeyimana"],
    ["Image Credits", "All tables and charts were produced by the author from public World Bank data; no photographs are used"],
    ["Data Sources", "World Bank World Development Indicators via FRED (Federal Reserve Bank of St. Louis) and TheGlobalEconomy.com"],
  ]));
  out.push(new Paragraph({ keepNext: true, spacing: { before: 280, after: 80 }, children: [new TextRun({ text: "Acknowledgements", bold: true, color: NAVY, size: 22, font: FONT })] }));
  out.push(body("The study relies on public data published by the World Bank and redistributed by FRED and TheGlobalEconomy.com. The author thanks these organisations for making the data openly available."));
  out.push(frontTitle("List of Acronyms, Abbreviations and Symbols"));
  out.push(body("Acronyms and abbreviations used in the report, in alphabetical order.", { italics: true, color: GREY }));
  out.push(table(["Acronym", "Meaning"], [
    ["CAGR", "Compound annual growth rate"], ["CORREL", "Excel function for the Pearson correlation"], ["CTE", "Common table expression (SQL WITH clause)"], ["FRED", "Federal Reserve Economic Data (Federal Reserve Bank of St. Louis)"],
    ["GDP", "Gross domestic product"], ["INE", "Instituto Nacional de Estatística (Mozambique's national statistics institute)"], ["MZN", "Mozambican metical (currency)"], ["pp", "Percentage points"],
    ["r", "Pearson correlation coefficient"], ["SIM", "Subscriber identity module (mobile card)"], ["SQL", "Structured Query Language"], ["SQLite", "Embedded relational database used in this project"],
    ["US$", "United States dollars (current prices unless stated)"], ["WDI", "World Development Indicators (World Bank)"], ["YoY", "Year on year"],
  ].map(r => [{ t: r[0], bold: true }, r[1]]), [2200, 7324], { band: true }));
  return out;
}

async function main() {
  content(); const heads = HEADS.slice();
  const bodyContent = content();
  const frontContent = front(heads);
  fs.writeFileSync(path.join(__dirname, "index.json"), JSON.stringify({ heads: heads.map(h => h.text), tables: REG.table, figures: REG.figure }, null, 1));
  const page = { size: { width: 11906, height: 16838 }, margin: { top: 1191, right: 1191, bottom: 1134, left: 1191, header: 720, footer: 720 } };
  const cap = "Mozambique digital connectivity and economy, 2000-2024";
  const doc = new Document({
    creator: "Marc Gabriel Nizeyimana", title: "Mozambique Digital Connectivity & Economy, 2000 to 2024", description: "SQL and Excel analysis of World Bank data",
    styles: { default: { document: { run: { font: FONT, size: 20 } } }, paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 28, bold: true, color: NAVY }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, keepLines: true, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 6, space: 4, color: "BFC8D6" } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 23, bold: true, color: "2E74B5" }, paragraph: { spacing: { before: 280, after: 100 }, keepNext: true, keepLines: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 21, bold: true, color: "2E74B5" }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ] },
    numbering: { config: [{ reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }, { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 800, hanging: 260 } } } }] }] },
    sections: [
      { properties: { page }, children: cover() },
      { properties: { page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN } }, type: SectionType.NEXT_PAGE }, footers: { default: footer(cap) }, children: frontContent },
      { properties: { page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } }, type: SectionType.NEXT_PAGE }, footers: { default: footer(cap) }, children: bodyContent },
    ],
  });
  const buf = await Packer.toBuffer(doc); fs.writeFileSync(path.join(__dirname, "out.docx"), buf); console.log("written", buf.length);
}
main();
