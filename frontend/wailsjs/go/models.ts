export namespace db {
	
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
	    name: string;
	    description: string;
	    keys: SimpleKey[];
	
	    static createFrom(source: any = {}) {
	        return new LockerKey(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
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
	export class Result {
	    keyName: string;
	    doorDescription: string;
	    locker: string;
	    quantity: number;
	    status: string;
	
	    static createFrom(source: any = {}) {
	        return new Result(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.keyName = source["keyName"];
	        this.doorDescription = source["doorDescription"];
	        this.locker = source["locker"];
	        this.quantity = source["quantity"];
	        this.status = source["status"];
	    }
	}

}

