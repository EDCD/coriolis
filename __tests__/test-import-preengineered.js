import { shipFromLoadoutJSON } from '../src/app/utils/JournalUtils';

/**
 * Pre-engineered modules share their FD Name with the ordinary module. The
 * journal marks them with EngineerID 399999 and no Engineer name; some exporters keep
 * only the pre-engineered BlueprintID.
 */
describe('Import pre-engineered modules', function() {
  const slef = jest.requireActual('./fixtures/slef-federal-dropship.json');

  /**
   * Import the fixture with its Frame Shift Drive replaced
   * @param {Object} fsd the journal FrameShiftDrive module
   * @return {Ship} the imported ship
   */
  function importWithFsd(fsd) {
    const loadout = JSON.parse(JSON.stringify(slef.data));
    loadout.Modules = loadout.Modules.map(m => m.Slot === 'FrameShiftDrive' ? fsd : m);
    return shipFromLoadoutJSON(loadout);
  }

  const v1Engineering = {
    EngineerID: 399999,
    BlueprintID: 128998592,
    BlueprintName: 'FSD_LongRange',
    Level: 5,
    Quality: 1.0,
    Modifiers: [
      { Label: 'Mass', Value: 26.0, OriginalValue: 20.0 },
      { Label: 'Integrity', Value: 84.0, OriginalValue: 120.0 },
      { Label: 'PowerDraw', Value: 0.69, OriginalValue: 0.6 },
      { Label: 'BootTime', Value: 2.0, OriginalValue: 10.0 },
      { Label: 'FSDOptimalMass', Value: 1997.5, OriginalValue: 1175.0 }
    ]
  };

  it('imports a V1 (SCO) Frame Shift Drive as the pre-engineered module', function() {
    const ship = importWithFsd({
      Slot: 'FrameShiftDrive', Item: 'int_hyperdrive_overcharge_size5_class5', On: true, Priority: 0,
      Engineering: v1Engineering
    });
    const fsd = ship.standard[2].m;
    expect(fsd.id).toBe('5R');
    expect(fsd.preEngineered).toBeTruthy();
    expect(fsd.blueprint.fdname).toBe('FSD_LongRange');
    expect(fsd.getOptMass()).toBeCloseTo(1997.5);
    expect(fsd.getMass()).toBeCloseTo(26);
    expect(fsd.getIntegrity()).toBeCloseTo(84);
    expect(fsd.getPowerUsage()).toBeCloseTo(0.69);
  });

  it('imports a V1 (pre-SCO) Frame Shift Drive as the pre-engineered module', function() {
    const ship = importWithFsd({
      Slot: 'FrameShiftDrive', Item: 'int_hyperdrive_size5_class5', On: true, Priority: 0,
      Engineering: v1Engineering
    });
    expect(ship.standard[2].m.id).toBe('5O');
  });

  it('keeps an experimental effect on a V1 Frame Shift Drive', function() {
    const ship = importWithFsd({
      Slot: 'FrameShiftDrive', Item: 'int_hyperdrive_overcharge_size5_class5', On: true, Priority: 0,
      Engineering: Object.assign({}, v1Engineering, { ExperimentalEffect: 'special_fsd_heavy' })
    });
    const fsd = ship.standard[2].m;
    expect(fsd.id).toBe('5R');
    expect(fsd.blueprint.special).toBeTruthy();
    expect(fsd.blueprint.special.edname).toBe('special_fsd_heavy');
  });

  it('imports a V1 (SCO) Frame Shift Drive exported without EngineerID (EDDiscovery)', function() {
    const engineering = Object.assign({}, v1Engineering);
    delete engineering.EngineerID;
    const ship = importWithFsd({
      Slot: 'FrameShiftDrive', Item: 'int_hyperdrive_overcharge_size5_class5', On: true, Priority: 0,
      Engineering: engineering
    });
    const fsd = ship.standard[2].m;
    expect(fsd.id).toBe('5R');
    expect(fsd.preEngineered).toBeTruthy();
  });

  it('imports an engineer-modified SCO Frame Shift Drive as the ordinary module', function() {
    const ship = importWithFsd({
      Slot: 'FrameShiftDrive', Item: 'int_hyperdrive_overcharge_size5_class5', On: true, Priority: 0,
      Engineering: {
        Engineer: 'Elvira Martuuk', EngineerID: 300160, BlueprintID: 128673694,
        BlueprintName: 'FSD_LongRange', Level: 5, Quality: 1.0,
        Modifiers: [{ Label: 'FSDOptimalMass', Value: 1997.5, OriginalValue: 1175.0 }]
      }
    });
    const fsd = ship.standard[2].m;
    expect(fsd.preEngineered).toBeFalsy();
    expect(fsd.blueprint.fdname).toBe('FSD_LongRange');
  });
});
