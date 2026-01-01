export const Container = {
  Shaker: 1,
  RockGlass: 2,
  HighballGlass: 3,
  MartiniGlass: 4,
};
export const ContainerDetails = {
  [Container.Shaker]: {
    name: '摇酒器',
  },
  [Container.RockGlass]: {
    name: '岩石杯',
  },
  [Container.HighballGlass]: {
    name: '高球杯',
  },
  [Container.MartiniGlass]: {
    name: '马天尼杯',
  },
};
export const Operation = {
  ChangeContainer: 1,
  Add: 2,
  Shake: 3,
  Stir: 4,
  Grind: 5,
  Decorate: 6,
  CoolContainer: 7,
  Pour: 8,
};
export const ParamType = {
  Ingredient: 1,
  Number: 2,
  Container: 3,
};
export const ParamTypeDetail = {
  [ParamType.Container]: {
    name: '容器',
    enums: Container,
    details: ContainerDetails,
  },
  [ParamType.Ingredient]: {
    name: '原料',
  },
};
export const OperationDetails = {
  [Operation.ChangeContainer]: {
    name: '🥃 更换容器',
    params: [
      {
        name: '容器类型',
        type: ParamType.Container,
      },
    ],
  },
  [Operation.Add]: {
    name: '➕ 添加',
    params: [
      {
        name: '原料',
        type: ParamType.Ingredient,
      },
      {
        name: '量',
        type: ParamType.Number,
      },
    ],
  },
  [Operation.Shake]: {
    name: '🫨 摇酒',
  },
  [Operation.Stir]: {
    name: '🥄 搅拌',
  },
  [Operation.Grind]: {
    name: '✊ 捣压',
  },
  [Operation.Decorate]: {
    name: '✨ 装饰',
    params: [
      {
        name: '装饰物',
        type: ParamType.Ingredient,
      },
      {
        name: '量',
        type: ParamType.Number,
      },
    ],
  },
  [Operation.CoolContainer]: {
    name: '🧊 冰杯',
  },
  [Operation.Pour]: {
    name: '💧 倒入',
    params: [
      {
        name: '容器',
        type: ParamType.Container,
      },
    ],
  },
};
