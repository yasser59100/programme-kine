/* ═══════════ KinéForce — « Erreur à éviter » : Yass montre l'erreur fréquente, puis revient à la bonne position ═══════════
   Poses d'erreur proposées par GPT (19/12), sur 10 exercices clés. key = pose correcte de départ ; pose = pose d'erreur ;
   light = luminosité des muscles travaillés par phase (mode Muscles). Montré seulement en démonstration : le patient ne le reproduit pas. */
window.KineErreurs = {
 "Squat bilatéral": {
  "key": "down",
  "label": "Les genoux rentrent vers l'intérieur",
  "pose": {
   "pelvis": {
    "p": [
     0,
     0.657,
     -0.222
    ],
    "r": [
     13,
     0,
     0
    ]
   },
   "spine": [
    12,
    0,
    0
   ],
   "head": -14,
   "L": {
    "foot": {
     "at": [
      0.1549494028981311,
      0,
      0.11737771208805668
     ],
     "yaw": 12,
     "pole": [
      -0.34,
      0.05,
      1
     ]
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.1549494028981311,
      0,
      0.11737771208805668
     ],
     "yaw": -12,
     "pole": [
      0.34,
      0.05,
      1
     ]
    }
   },
   "LA": {
    "ang": [
     80,
     6,
     0,
     0
    ]
   },
   "RA": {
    "ang": [
     80,
     6,
     0,
     0
    ]
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Fentes avant unilatérales": {
  "key": "down",
  "label": "Le buste bascule sur le côté",
  "pose": {
   "pelvis": {
    "p": [
     0,
     0.55,
     0.54
    ],
    "r": [
     0,
     0,
     0
    ]
   },
   "spine": [
    0,
    0,
    22
   ],
   "head": 0,
   "L": {
    "foot": {
     "at": [
      0.1,
      0,
      1.06
     ],
     "yaw": 0
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.1,
      0,
      0.12
     ],
     "yaw": 0,
     "lift": 40
    }
   },
   "LA": {
    "ang": [
     4,
     7,
     0,
     10
    ]
   },
   "RA": {
    "ang": [
     4,
     7,
     0,
     10
    ]
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Pont de hanche": {
  "key": "up",
  "label": "Les genoux se referment",
  "pose": {
   "pelvis": {
    "p": [
     0,
     0.288,
     -0.029
    ],
    "r": [
     -110,
     0,
     0
    ]
   },
   "spine": [
    0,
    0,
    0
   ],
   "head": 20,
   "L": {
    "foot": {
     "at": [
      0.13,
      0,
      0.74
     ],
     "yaw": 0,
     "pole": [
      -0.32,
      1,
      0
     ]
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.13,
      0,
      0.74
     ],
     "yaw": 0,
     "pole": [
      0.32,
      1,
      0
     ]
    }
   },
   "LA": {
    "hand": {
     "at": [
      0.29,
      0.05,
      0.02
     ],
     "pole": [
      1,
      0.4,
      0
     ]
    }
   },
   "RA": {
    "hand": {
     "at": [
      -0.29,
      0.05,
      0.02
     ],
     "pole": [
      -1,
      0.4,
      0
     ]
    }
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Soulevé de terre roumain avec charge": {
  "key": "down",
  "label": "Le dos s'arrondit sous la charge",
  "pose": {
   "pelvis": {
    "p": [
     0,
     "auto",
     -0.16
    ],
    "r": [
     42,
     0,
     0
    ]
   },
   "spine": [
    32,
    0,
    0
   ],
   "head": -12,
   "L": {
    "foot": {
     "at": [
      0.12837077684929504,
      0,
      0.1197076860311789
     ],
     "yaw": 4
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.12837077684929504,
      0,
      0.1197076860311789
     ],
     "yaw": -4
    }
   },
   "LA": {
    "ang": [
     62,
     6,
     0,
     5
    ]
   },
   "RA": {
    "ang": [
     62,
     6,
     0,
     5
    ]
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Pompes complètes": {
  "key": "down",
  "label": "La tête plonge avant la poitrine",
  "pose": {
   "L": {
    "foot": {
     "at": [
      0.12,
      0,
      0.12
     ],
     "yaw": 0,
     "lift": 70
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.12,
      0,
      0.12
     ],
     "yaw": 0,
     "lift": 70
    }
   },
   "pelvis": {
    "p": [
     0,
     0.243,
     1.018
    ],
    "r": [
     83.3,
     0,
     0
    ]
   },
   "spine": [
    0,
    0,
    0
   ],
   "head": 32,
   "LA": {
    "hand": {
     "at": [
      0.24,
      0.0202,
      1.44
     ],
     "pole": [
      0.6,
      0.3,
      -0.7
     ]
    }
   },
   "RA": {
    "hand": {
     "at": [
      -0.24,
      0.0202,
      1.44
     ],
     "pole": [
      -0.6,
      0.3,
      -0.7
     ]
    }
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Élévation latérale": {
  "key": "up",
  "label": "Le buste part en arrière pour lancer les bras",
  "pose": {
   "pelvis": {
    "p": [
     0,
     "auto",
     0
    ],
    "r": [
     0,
     0,
     0
    ]
   },
   "spine": [
    -17,
    0,
    0
   ],
   "head": 0,
   "L": {
    "foot": {
     "at": [
      0.12254341559211841,
      0,
      0.11934262744419279
     ],
     "yaw": 6
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.12254341559211841,
      0,
      0.11934262744419279
     ],
     "yaw": -6
    }
   },
   "LA": {
    "ang": [
     8,
     85,
     0,
     12
    ]
   },
   "RA": {
    "ang": [
     8,
     85,
     0,
     12
    ]
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Rowing deux bras penché": {
  "key": "up",
  "label": "Le tronc se redresse pour tirer",
  "pose": {
   "pelvis": {
    "p": [
     0,
     "auto",
     -0.12
    ],
    "r": [
     25,
     0,
     0
    ]
   },
   "spine": [
    0,
    0,
    0
   ],
   "head": -12,
   "L": {
    "foot": {
     "at": [
      0.14254341559211842,
      0,
      0.11934262744419279
     ],
     "yaw": 6
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.14254341559211842,
      0,
      0.11934262744419279
     ],
     "yaw": -6
    }
   },
   "LA": {
    "hand": {
     "at": [
      0.22,
      0.86,
      0.2
     ],
     "pole": [
      0.3,
      1,
      -0.6
     ]
    }
   },
   "RA": {
    "hand": {
     "at": [
      -0.22,
      0.86,
      0.2
     ],
     "pole": [
      -0.3,
      1,
      -0.6
     ]
    }
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Montée de marche sur le côté": {
  "key": "up",
  "label": "Le buste penche sur le côté",
  "pose": {
   "LA": {
    "hand": {
     "at": [
      0.2,
      0.98,
      -0.02
     ],
     "pole": [
      1,
      -0.3,
      -0.6
     ]
    }
   },
   "RA": {
    "hand": {
     "at": [
      -0.2,
      0.98,
      -0.02
     ],
     "pole": [
      -1,
      -0.3,
      -0.6
     ]
    }
   },
   "pelvis": {
    "p": [
     0.28,
     "auto",
     0
    ],
    "r": [
     0,
     0,
     0
    ]
   },
   "spine": [
    2,
    0,
    20
   ],
   "head": 0,
   "L": {
    "foot": {
     "at": [
      0.3,
      0.18,
      0.12
     ],
     "yaw": 0
    }
   },
   "R": {
    "ang": [
     10,
     16,
     0,
     40,
     0
    ]
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.7,
   "up": 1,
   "down": 0.78
  }
 },
 "Plank — gainage avant-bras": {
  "key": "hold",
  "label": "La tête tombe vers le sol",
  "pose": {
   "pelvis": {
    "p": [
     0,
     0.25,
     0.015
    ],
    "r": [
     81.3,
     0,
     0
    ]
   },
   "spine": [
    0,
    0,
    0
   ],
   "head": 34,
   "L": {
    "ang": [
     0,
     4,
     0,
     0,
     -10
    ]
   },
   "R": {
    "ang": [
     0,
     4,
     0,
     0,
     -10
    ]
   },
   "LA": {
    "hand": {
     "at": [
      0.13,
      0.047,
      0.76
     ],
     "pole": [
      0.2,
      -1,
      -0.2
     ]
    }
   },
   "RA": {
    "hand": {
     "at": [
      -0.13,
      0.047,
      0.76
     ],
     "pole": [
      -0.2,
      -1,
      -0.2
     ]
    }
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.95,
   "up": 1,
   "down": 0.78
  }
 },
 "Pointes de pieds tenues": {
  "key": "up",
  "label": "Un talon reste plus bas que l'autre",
  "pose": {
   "pelvis": {
    "p": [
     0,
     "auto",
     0
    ],
    "r": [
     0,
     0,
     0
    ]
   },
   "spine": [
    2,
    0,
    0
   ],
   "head": 0,
   "L": {
    "foot": {
     "at": [
      0.09,
      0,
      0.12
     ],
     "yaw": 0,
     "lift": 38
    }
   },
   "R": {
    "foot": {
     "at": [
      -0.09,
      0,
      0.12
     ],
     "yaw": 0,
     "lift": 12
    }
   },
   "LA": {
    "hand": {
     "at": [
      0.2,
      1.32,
      0.5
     ],
     "pole": [
      0.5,
      -1,
      -0.3
     ]
    }
   },
   "RA": {
    "hand": {
     "at": [
      -0.2,
      1.32,
      0.5
     ],
     "pole": [
      -0.5,
      -1,
      -0.3
     ]
    }
   }
  },
  "light": {
   "rest": 0.24,
   "hold": 0.95,
   "up": 1,
   "down": 0.78
  }
 }
};
