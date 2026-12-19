const unoGen = () => {
  const res: string[] = [];

  const nums = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "12",
    "14",
  ];

  const colors = ["r", "g", "b", "y"];

  for (const color of colors) {
    for (const num of nums) {
      const str1 = color + num + "1";
      const str2 = color + num + "2";

      if (num == "0") {
        res.push(str1);
      } else {
        res.push(str1, str2);
      }
    }
  }

  ["11", "13"].map((s) => {
    [1, 2, 3, 4].map((nId) => {
      res.push("s" + s + nId.toString());
    });
  });

  return res;
};

export const uniqueUnoGen = () => {
  const res: string[] = [];
  const colors = ["r", "g", "b", "y"];
  const nums = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "12",
    "14",
  ];
  const specialNums = ["11", "13"];
  for (const color of colors) {
    for (const num of nums) {
      res.push(color + num + "1");
    }
    for (const specialNum of specialNums) {
      res.push("s" + specialNum + "1");
    }
  }
  for (const color of colors) {
    res.push(color + "0" + "1");
  }
  return res;
};

export default unoGen;
