#!/usr/bin/env python3
"""Singularity 2.0 calculator (complete-set extra): safe math, percent, conversions.
Usage: python3 calculator.py "12*8" | "15% of 80" | "5 km to miles"
By Anonymous of Peace. Free forever."""
import sys, re, ast, operator

OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
       ast.Div: operator.truediv, ast.Pow: operator.pow, ast.Mod: operator.mod,
       ast.USub: operator.neg}
def safe_eval(node):
    if isinstance(node, ast.Expression): return safe_eval(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)): return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in OPS:
        return OPS[type(node.op)](safe_eval(node.left), safe_eval(node.right))
    if isinstance(node, ast.UnaryOp) and type(node.op) in OPS:
        return OPS[type(node.op)](safe_eval(node.operand))
    raise ValueError("unsupported expression")

CONV = [(r"([\d.]+)\s*km\s*(?:to|in)\s*miles?", lambda v: (v*0.621371, "miles")),
        (r"([\d.]+)\s*miles?\s*(?:to|in)\s*km", lambda v: (v*1.60934, "km")),
        (r"([\d.]+)\s*kg\s*(?:to|in)\s*(?:lb|pounds?)", lambda v: (v*2.20462, "lb")),
        (r"([\d.]+)\s*c(?:elsius)?\s*(?:to|in)\s*f(?:ahrenheit)?", lambda v: (v*9/5+32, "F"))]

def calculate(expr):
    e = expr.strip().lower()
    m = re.match(r"([\d.]+)\s*%\s*of\s*([\d.]+)", e)
    if m: return f"{m.group(1)}% of {m.group(2)} = {round(float(m.group(1))/100*float(m.group(2)), 4)}"
    for pat, fn in CONV:
        m = re.match(pat, e)
        if m:
            v, unit = fn(float(m.group(1)))
            return f"{expr.strip()} = {round(v, 4)} {unit}"
    cleaned = e.replace("x", "*").replace("^", "**").replace("?", "")
    if not re.fullmatch(r"[\d\s+\-*/().%*]+", cleaned):
        return "Cannot calculate that safely. Try: 12*8, 15% of 80, 5 km to miles."
    return f"{expr.strip()} = {round(safe_eval(ast.parse(cleaned, mode='eval')), 4)}"

if __name__ == "__main__":
    print(calculate(" ".join(sys.argv[1:]) or "12*8"))
