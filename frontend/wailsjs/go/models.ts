export namespace db {
	
	export enum Status {
	    Error = "error",
	    Success = "success",
	    Warning = "warning",
	}
	export class DoorsByFloor {
	    doorID: number;
	    doorName: string;
	    doorDescription: string;
	    zoneID: number;
	    zoneName: string;
	
	    static createFrom(source: any = {}) {
	        return new DoorsByFloor(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.doorID = source["doorID"];
	        this.doorName = source["doorName"];
	        this.doorDescription = source["doorDescription"];
	        this.zoneID = source["zoneID"];
	        this.zoneName = source["zoneName"];
	    }
	}
	export class DoorsByZone {
	    doorID: number;
	    doorName: string;
	    doorDescription: string;
	    floorID: number;
	    floorName: string;
	
	    static createFrom(source: any = {}) {
	        return new DoorsByZone(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.doorID = source["doorID"];
	        this.doorName = source["doorName"];
	        this.doorDescription = source["doorDescription"];
	        this.floorID = source["floorID"];
	        this.floorName = source["floorName"];
	    }
	}
	export class Floor {
	    floorID: number;
	    floorName: string;
	
	    static createFrom(source: any = {}) {
	        return new Floor(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.floorID = source["floorID"];
	        this.floorName = source["floorName"];
	    }
	}
	export class Keys {
	    keyID: number;
	    keyName: string;
	    keyDescription: string;
	    keyQuantity: number;
	    lockerName: string;
	    keyStatusNote: string;
	
	    static createFrom(source: any = {}) {
	        return new Keys(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.keyID = source["keyID"];
	        this.keyName = source["keyName"];
	        this.keyDescription = source["keyDescription"];
	        this.keyQuantity = source["keyQuantity"];
	        this.lockerName = source["lockerName"];
	        this.keyStatusNote = source["keyStatusNote"];
	    }
	}
	export class Zone {
	    zoneID: number;
	    zoneName: string;
	
	    static createFrom(source: any = {}) {
	        return new Zone(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.zoneID = source["zoneID"];
	        this.zoneName = source["zoneName"];
	    }
	}
	export class FloorMetadata {
	    floorID: number;
	    floorName: string;
	    doors: DoorsByFloor[];
	    numberOfDoors: number;
	    zones: Zone[];
	    numberOfZones: number;
	    keys: Keys[];
	    keysQuantityForFloor: number;
	
	    static createFrom(source: any = {}) {
	        return new FloorMetadata(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.floorID = source["floorID"];
	        this.floorName = source["floorName"];
	        this.doors = this.convertValues(source["doors"], DoorsByFloor);
	        this.numberOfDoors = source["numberOfDoors"];
	        this.zones = this.convertValues(source["zones"], Zone);
	        this.numberOfZones = source["numberOfZones"];
	        this.keys = this.convertValues(source["keys"], Keys);
	        this.keysQuantityForFloor = source["keysQuantityForFloor"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class SimpleKey {
	    name: string;
	    description: string;
	    statusName: string;
	    statusNote: string;
	
	    static createFrom(source: any = {}) {
	        return new SimpleKey(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.description = source["description"];
	        this.statusName = source["statusName"];
	        this.statusNote = source["statusNote"];
	    }
	}
	export class LockerKey {
	    id: number;
	    name: string;
	    description: string;
	    keys: SimpleKey[];
	
	    static createFrom(source: any = {}) {
	        return new LockerKey(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.description = source["description"];
	        this.keys = this.convertValues(source["keys"], SimpleKey);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ResultForDoorsPage {
	    doorID: number;
	    doorName: string;
	    doorDescription: string;
	    floorID: number;
	    floor: string;
	    zoneID: number;
	    zone: string;
	    keyQuantity: number;
	
	    static createFrom(source: any = {}) {
	        return new ResultForDoorsPage(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.doorID = source["doorID"];
	        this.doorName = source["doorName"];
	        this.doorDescription = source["doorDescription"];
	        this.floorID = source["floorID"];
	        this.floor = source["floor"];
	        this.zoneID = source["zoneID"];
	        this.zone = source["zone"];
	        this.keyQuantity = source["keyQuantity"];
	    }
	}
	export class ResultForKeysPage {
	    keyID: number;
	    keyName: string;
	    keyStatusNote: string;
	    doorID: number;
	    doorName: string;
	    doorDescription: string;
	    floorID: number;
	    floorName: string;
	    zoneID: number;
	    zoneName: string;
	    lockerID: number;
	    locker: string;
	    quantity: number;
	    statusID: number;
	    status: string;
	
	    static createFrom(source: any = {}) {
	        return new ResultForKeysPage(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.keyID = source["keyID"];
	        this.keyName = source["keyName"];
	        this.keyStatusNote = source["keyStatusNote"];
	        this.doorID = source["doorID"];
	        this.doorName = source["doorName"];
	        this.doorDescription = source["doorDescription"];
	        this.floorID = source["floorID"];
	        this.floorName = source["floorName"];
	        this.zoneID = source["zoneID"];
	        this.zoneName = source["zoneName"];
	        this.lockerID = source["lockerID"];
	        this.locker = source["locker"];
	        this.quantity = source["quantity"];
	        this.statusID = source["statusID"];
	        this.status = source["status"];
	    }
	}
	
	
	export class ZoneMetadata {
	    zoneID: number;
	    zoneName: string;
	    doors: DoorsByZone[];
	    numberOfDoors: number;
	    floors: Floor[];
	    numberOfFloors: number;
	    keys: Keys[];
	    keysQuantityForZone: number;
	
	    static createFrom(source: any = {}) {
	        return new ZoneMetadata(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.zoneID = source["zoneID"];
	        this.zoneName = source["zoneName"];
	        this.doors = this.convertValues(source["doors"], DoorsByZone);
	        this.numberOfDoors = source["numberOfDoors"];
	        this.floors = this.convertValues(source["floors"], Floor);
	        this.numberOfFloors = source["numberOfFloors"];
	        this.keys = this.convertValues(source["keys"], Keys);
	        this.keysQuantityForZone = source["keysQuantityForZone"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

