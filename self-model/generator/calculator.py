#!/usr/bin/env python3
"""Calibration + coverage calculator."""
def calibration(conf,correct): return round(1-abs(conf-correct),4)
def coverage(done,total): return round(100*done/total,2) if total else 0
if __name__=="__main__": print(calibration(0.9,0.85),coverage(26,26))
