import os, csv
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
R = lambda n: list(csv.DictReader(open(os.path.join(ROOT, "sql/results", n + ".csv"), newline="")))
SURF, INK, INK2, GRID = "#fcfcfb", "#0b0b0b", "#52514e", "#e3e2de"
BLUE, ORANGE = "#2a78d6", "#eb6834"
plt.rcParams.update({"figure.facecolor": SURF, "axes.facecolor": SURF, "savefig.facecolor": SURF, "axes.edgecolor": GRID, "axes.labelcolor": INK2,
    "xtick.color": INK2, "ytick.color": INK2, "text.color": INK, "font.size": 10, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": .8, "axes.axisbelow": True})
def titles(fig, t, s):
    fig.text(.06, .965, t, fontsize=14, fontweight="bold", ha="left", va="top"); fig.text(.06, .905, s, fontsize=10, color=INK2, ha="left", va="top")
def finish(fig, name, src="Source: World Bank WDI via FRED; author's SQL and Excel calculations"):
    fig.text(.06, .02, src, fontsize=8, color=INK2); fig.savefig(os.path.join(ROOT, "charts", name), dpi=160); plt.close(fig)

c = R("q02_cagr_2010_2024")[::-1]
fig, ax = plt.subplots(figsize=(9, 4.6)); fig.subplots_adjust(top=.78, bottom=.16, left=.3, right=.93)
ax.barh([r["metric"] for r in c], [float(r["cagr_pct"]) for r in c], color=[BLUE if "Internet" in r["metric"] else "#b9b8b3" for r in c], height=.55); ax.grid(axis="y", visible=False)
for i, r in enumerate(c): ax.text(float(r["cagr_pct"]) + .2, i, f"{float(r['cagr_pct']):.1f}%", va="center", fontsize=10)
ax.set_xlim(0, 14.5); ax.set_xlabel("Compound annual growth rate, 2010 to 2024 (%)")
titles(fig, "Internet use grew more than twice as fast as GDP", "Compound annual growth rate, 2010-2024, Mozambique"); finish(fig, "06_cagr_comparison.png")

g = R("q07_gdp_per_capita_growth")
fig, ax = plt.subplots(figsize=(9, 4.8)); fig.subplots_adjust(top=.8, bottom=.14, left=.08, right=.97)
ax.bar([int(r["year"]) for r in g], [float(r["growth_pct"]) for r in g], color=[ORANGE if float(r["growth_pct"]) < 0 else BLUE for r in g], width=.7)
ax.axhline(0, color=INK2, lw=.8); ax.set_xticks(range(2001, 2025, 3)); ax.set_ylabel("Year-on-year change (%)"); ax.set_ylim(-32, 28)
ax.text(2016, -31, "2016: -27.7%", ha="center", fontsize=9); ax.text(2011, 25.5, "2011: +24.6%", ha="center", fontsize=9)
titles(fig, "Six years of falling income per person; 2016 was the worst", "Yearly change in GDP per capita (current US$); orange = decline"); finish(fig, "07_gdp_per_capita_growth.png")

p = R("q04_period_summary")
fig, ax = plt.subplots(figsize=(9, 4.6)); fig.subplots_adjust(top=.78, bottom=.14, left=.1, right=.93)
ax.bar([r["period"] for r in p], [float(r["avg_internet_gain_pp_per_year"]) for r in p], color=BLUE, width=.5); ax.grid(axis="x", visible=False)
for i, r in enumerate(p): ax.text(i, float(r["avg_internet_gain_pp_per_year"]) + .04, f"{float(r['avg_internet_gain_pp_per_year']):.2f}", ha="center", fontsize=10)
ax.set_ylim(0, 1.95); ax.set_ylabel("Percentage points gained per year")
titles(fig, "The average yearly gain grew more than fivefold in 25 years", "Average yearly change in internet users per 100 people, by period"); finish(fig, "08_period_comparison.png")

k = R("q08_correlations"); k = sorted(k, key=lambda r: float(r["pearson_r"]))
lab = {"Internet per 100 vs GDP per capita (levels)": "Internet vs GDP per capita\n(levels)", "Mobile per 100 vs GDP per capita (levels)": "Mobile vs GDP per capita\n(levels)", "Internet yearly gain (pp) vs GDP per capita growth (changes)": "Internet gain vs GDP per capita\ngrowth (yearly changes)"}
fig, ax = plt.subplots(figsize=(9, 4.4)); fig.subplots_adjust(top=.78, bottom=.16, left=.3, right=.93)
ax.barh([lab[r["label"]] for r in k], [float(r["pearson_r"]) for r in k], color=[BLUE if float(r["pearson_r"]) > .1 else "#b9b8b3" for r in k], height=.5); ax.grid(axis="y", visible=False)
for i, r in enumerate(k): ax.text(float(r["pearson_r"]) + .015, i, f"r = {float(r['pearson_r']):.2f}", va="center", fontsize=10)
ax.set_xlim(0, 1); ax.set_xlabel("Pearson correlation (r)")
titles(fig, "Levels move together; yearly changes do not", "Pearson correlation, 25 yearly observations (24 for changes). Not causal."); finish(fig, "09_correlations.png")
print("ok")
